import {
	type Database,
	findOrderByChargeId,
	findOrderByDisputeId,
	insertLedgerEntries,
	insertReconciliationRun,
	listLedgerEntriesForSources,
	type NewLedgerEntry,
} from "@auctionhouse/db";
import { LedgerEntryType, type ProviderTransaction, type Reconciliation, reconcile } from "@auctionhouse/domain";
import type { PaymentsGateway } from "./ports";

const MS_PER_DAY = 86_400_000;
const SETTLING_DELAY_MS = 60 * 60 * 1000;

export interface ReconciliationWindow {
	readonly from: Date;
	readonly to: Date;
}

export function previousDay(now: Date): ReconciliationWindow {
	const to = new Date(now.getTime() - SETTLING_DELAY_MS);
	return { from: new Date(to.getTime() - MS_PER_DAY), to };
}

async function processingFees(db: Database, transactions: readonly ProviderTransaction[]): Promise<NewLedgerEntry[]> {
	const entries: NewLedgerEntry[] = [];
	for (const transaction of transactions) {
		if (transaction.feeMinorUnits === 0 || transaction.sourceId === null) {
			continue;
		}
		const order =
			(await findOrderByChargeId(db, transaction.sourceId)) ?? (await findOrderByDisputeId(db, transaction.sourceId));
		if (order) {
			entries.push({
				orderId: order.id,
				type: LedgerEntryType.ProcessingFee,
				currency: order.currency,
				amountMinorUnits: -transaction.feeMinorUnits,
				stripeObjectId: transaction.id,
			});
		}
	}
	return entries;
}

export async function reconcileLedger(
	db: Database,
	payments: PaymentsGateway,
	window: ReconciliationWindow,
): Promise<Reconciliation> {
	const transactions = await payments.listBalanceTransactions(window);
	const sources = [...new Set(transactions.flatMap((transaction) => transaction.sourceId ?? []))];
	const result = reconcile(transactions, await listLedgerEntriesForSources(db, sources));

	const fees = await processingFees(db, transactions);
	await insertLedgerEntries(db, fees);
	await insertReconciliationRun(db, {
		windowStart: window.from,
		windowEnd: window.to,
		transactionCount: transactions.length,
		driftCount: result.drift.length,
		drift: result.drift,
		feesMinorUnits: fees.reduce((sum, fee) => sum - fee.amountMinorUnits, 0),
		unattributedFeesMinorUnits: result.unattributedFeesMinorUnits,
	});
	if (result.drift.length > 0) {
		console.error(JSON.stringify({ message: "ledger_drift", count: result.drift.length, drift: result.drift.slice(0, 20) }));
	}
	return result;
}

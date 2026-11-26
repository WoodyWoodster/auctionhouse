import {
	type Database,
	insertLedgerEntries,
	listSubOrderLedgerEntries,
	type NewLedgerEntry,
	recordPayoutTakenBack,
	type SubOrderContext,
} from "@auctionhouse/db";
import {
	debtKeptFromPayout,
	type KeptFromPayout,
	LedgerEntryType,
	SELLER_DEBT_TYPES,
	sellerDebtLedgerId,
	transferReversalLedgerId,
	undoneRecoveryLedgerId,
} from "@auctionhouse/domain";
import type { PaymentsGateway } from "./ports";

function ledgerEntry(
	{ order, subOrder }: SubOrderContext,
	type: LedgerEntryType,
	amountMinorUnits: number,
	stripeObjectId: string,
): NewLedgerEntry {
	return { orderId: order.id, subOrderId: subOrder.id, type, currency: order.currency, amountMinorUnits, stripeObjectId };
}

async function reverseTransfer(
	payments: PaymentsGateway,
	context: SubOrderContext,
	transferId: string,
	amountMinorUnits: number,
): Promise<NewLedgerEntry[]> {
	const reversals = await payments.reverseTransfer({
		transferId,
		amountMinorUnits,
		idempotencyKey: `payout-reversal:${transferId}`,
	});
	const reversedMinorUnits = reversals.reduce((sum, reversal) => sum + reversal.amountMinorUnits, 0);
	const shortfallMinorUnits = amountMinorUnits - reversedMinorUnits;
	return [
		...reversals.map((reversal) =>
			ledgerEntry(
				context,
				LedgerEntryType.TransferReversal,
				reversal.amountMinorUnits,
				transferReversalLedgerId(transferId, reversal.id),
			),
		),
		...(shortfallMinorUnits > 0
			? [ledgerEntry(context, LedgerEntryType.SellerDebt, shortfallMinorUnits, sellerDebtLedgerId(transferId))]
			: []),
	];
}

function givenBack(context: SubOrderContext, kept: KeptFromPayout): NewLedgerEntry {
	return ledgerEntry(
		context,
		LedgerEntryType.SellerDebtRecovery,
		kept.amountMinorUnits,
		undoneRecoveryLedgerId(kept.ledgerId),
	);
}

function owedAgain(entries: readonly NewLedgerEntry[]): number {
	return entries
		.filter((entry) => SELLER_DEBT_TYPES.includes(entry.type))
		.reduce((sum, entry) => sum + entry.amountMinorUnits, 0);
}

export async function takeBackPayout(db: Database, payments: PaymentsGateway, context: SubOrderContext): Promise<void> {
	const { subOrder, order } = context;
	if (subOrder.paidOutAt === null || subOrder.payoutReversedAt) {
		return;
	}
	const kept = debtKeptFromPayout(await listSubOrderLedgerEntries(db, subOrder.id));
	const transferredMinorUnits = subOrder.sellerTransferMinorUnits - (kept?.amountMinorUnits ?? 0);
	const entries = [
		...(subOrder.stripeTransferId && transferredMinorUnits > 0
			? await reverseTransfer(payments, context, subOrder.stripeTransferId, transferredMinorUnits)
			: []),
		...(kept ? [givenBack(context, kept)] : []),
	];
	const recorded = await recordPayoutTakenBack(db, subOrder.id, entries);
	const owedMinorUnits = owedAgain(entries);
	if (recorded && owedMinorUnits > 0) {
		console.error(
			JSON.stringify({
				message: "seller_debt_recorded",
				subOrderId: subOrder.id,
				sellerId: subOrder.sellerId,
				currency: order.currency,
				owedMinorUnits,
			}),
		);
	}
}

export async function releaseDebtKeptForRefundedSale(db: Database, context: SubOrderContext): Promise<void> {
	const kept = debtKeptFromPayout(await listSubOrderLedgerEntries(db, context.subOrder.id));
	if (kept) {
		await insertLedgerEntries(db, [givenBack(context, kept)]);
	}
}

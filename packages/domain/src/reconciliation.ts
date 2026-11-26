import { LedgerEntryType } from "./marketplace";

export interface ProviderTransaction {
	readonly id: string;
	readonly sourceId: string | null;
	readonly amountMinorUnits: number;
	readonly feeMinorUnits: number;
}

export interface LedgerRecord {
	readonly type: LedgerEntryType;
	readonly stripeObjectId: string | null;
	readonly amountMinorUnits: number;
}

export const DriftReason = {
	MissingFromLedger: "missing_from_ledger",
	AmountMismatch: "amount_mismatch",
} as const;
export type DriftReason = (typeof DriftReason)[keyof typeof DriftReason];

export interface Drift {
	readonly sourceId: string;
	readonly reason: DriftReason;
	readonly providerMinorUnits: number;
	readonly ledgerMinorUnits: number;
}

export interface Reconciliation {
	readonly drift: readonly Drift[];
	readonly unattributedFeesMinorUnits: number;
}

const MOVEMENT_TYPES: readonly LedgerEntryType[] = [
	LedgerEntryType.Charge,
	LedgerEntryType.Refund,
	LedgerEntryType.Transfer,
	LedgerEntryType.TransferReversal,
	LedgerEntryType.Dispute,
];
const SUFFIX_SEPARATOR = ":";
const REVERSAL_SOURCE_PREFIX = "reversal";

export function transferReversalSource(transferId: string): string {
	return `${REVERSAL_SOURCE_PREFIX}${SUFFIX_SEPARATOR}${transferId}`;
}

export function transferReversalLedgerId(transferId: string, reversalId: string): string {
	return `${transferReversalSource(transferId)}${SUFFIX_SEPARATOR}${reversalId}`;
}

function belongsTo(record: LedgerRecord, sourceId: string): boolean {
	return (
		MOVEMENT_TYPES.includes(record.type) &&
		record.stripeObjectId !== null &&
		(record.stripeObjectId === sourceId || record.stripeObjectId.startsWith(`${sourceId}${SUFFIX_SEPARATOR}`))
	);
}

export function reconcile(
	transactions: readonly ProviderTransaction[],
	ledger: readonly LedgerRecord[],
): Reconciliation {
	const provider = new Map<string, number>();
	let unattributedFeesMinorUnits = 0;
	for (const transaction of transactions) {
		if (transaction.sourceId === null) {
			unattributedFeesMinorUnits += transaction.feeMinorUnits - transaction.amountMinorUnits;
			continue;
		}
		provider.set(transaction.sourceId, (provider.get(transaction.sourceId) ?? 0) + transaction.amountMinorUnits);
	}

	const drift: Drift[] = [];
	for (const [sourceId, providerMinorUnits] of provider) {
		const matching = ledger.filter((record) => belongsTo(record, sourceId));
		const ledgerMinorUnits = matching.reduce((sum, record) => sum + record.amountMinorUnits, 0);
		if (matching.length === 0) {
			drift.push({ sourceId, reason: DriftReason.MissingFromLedger, providerMinorUnits, ledgerMinorUnits: 0 });
		} else if (ledgerMinorUnits !== providerMinorUnits) {
			drift.push({ sourceId, reason: DriftReason.AmountMismatch, providerMinorUnits, ledgerMinorUnits });
		}
	}
	return { drift, unattributedFeesMinorUnits };
}

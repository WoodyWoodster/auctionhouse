import { LedgerEntryType } from "./marketplace";
import type { LedgerRecord } from "./reconciliation";

export const SELLER_DEBT_TYPES: readonly LedgerEntryType[] = [
	LedgerEntryType.SellerDebt,
	LedgerEntryType.SellerDebtRecovery,
];

const DEBT_PREFIX = "seller-debt";
const RECOVERY_PREFIX = "debt-recovery";
const UNDONE_SUFFIX = "undone";
const SEPARATOR = ":";

export function sellerDebtLedgerId(transferId: string): string {
	return `${DEBT_PREFIX}${SEPARATOR}${transferId}`;
}

export function debtRecoveryLedgerId(payoutKey: string): string {
	return `${RECOVERY_PREFIX}${SEPARATOR}${payoutKey}`;
}

export function undoneRecoveryLedgerId(recoveryLedgerId: string): string {
	return `${recoveryLedgerId}${SEPARATOR}${UNDONE_SUFFIX}`;
}

export function debtToRecover(payoutMinorUnits: number, owedMinorUnits: number): number {
	return Math.max(0, Math.min(payoutMinorUnits, owedMinorUnits));
}

export interface KeptFromPayout {
	readonly ledgerId: string;
	readonly amountMinorUnits: number;
}

export function debtKeptFromPayout(subOrderLedger: readonly LedgerRecord[]): KeptFromPayout | null {
	const recoveries = subOrderLedger.filter((record) => record.type === LedgerEntryType.SellerDebtRecovery);
	const ledgerIds = new Set(recoveries.map((record) => record.stripeObjectId));
	for (const record of recoveries) {
		const ledgerId = record.stripeObjectId;
		if (ledgerId !== null && record.amountMinorUnits < 0 && !ledgerIds.has(undoneRecoveryLedgerId(ledgerId))) {
			return { ledgerId, amountMinorUnits: -record.amountMinorUnits };
		}
	}
	return null;
}

import { describe, expect, it } from "vitest";
import { LedgerEntryType } from "./marketplace";
import {
	debtKeptFromPayout,
	debtRecoveryLedgerId,
	debtToRecover,
	sellerDebtLedgerId,
	undoneRecoveryLedgerId,
} from "./seller-debt";

describe("debtToRecover", () => {
	it("keeps the whole debt when the payout covers it, and the whole payout when it does not", () => {
		expect(debtToRecover(3534, 1000)).toBe(1000);
		expect(debtToRecover(3534, 3534)).toBe(3534);
		expect(debtToRecover(3534, 8928)).toBe(3534);
	});

	it("keeps nothing when nothing is owed, or when the seller is in credit", () => {
		expect(debtToRecover(3534, 0)).toBe(0);
		expect(debtToRecover(3534, -500)).toBe(0);
	});
});

describe("debtKeptFromPayout", () => {
	const first = debtRecoveryLedgerId("payout:sub-1");
	const second = debtRecoveryLedgerId("payout-after-dispute:sub-1:dp_1");
	const kept = (stripeObjectId: string, amountMinorUnits: number) => ({
		type: LedgerEntryType.SellerDebtRecovery,
		stripeObjectId,
		amountMinorUnits,
	});

	it("finds what the current payout kept back", () => {
		expect(debtKeptFromPayout([kept(first, -1000)])).toEqual({ ledgerId: first, amountMinorUnits: 1000 });
	});

	it("finds nothing when the payout kept nothing, or when what it kept is already owed again", () => {
		const transfer = { type: LedgerEntryType.Transfer, stripeObjectId: "tr_1", amountMinorUnits: -3534 };
		const owed = { type: LedgerEntryType.SellerDebt, stripeObjectId: sellerDebtLedgerId("tr_1"), amountMinorUnits: 3534 };

		expect(debtKeptFromPayout([transfer, owed])).toBeNull();
		expect(debtKeptFromPayout([kept(second, 0)])).toBeNull();
		expect(debtKeptFromPayout([kept(first, -1000), kept(undoneRecoveryLedgerId(first), 1000)])).toBeNull();
	});

	it("finds the later payout's share after an earlier one was taken back", () => {
		const ledger = [kept(first, -1000), kept(undoneRecoveryLedgerId(first), 1000), kept(second, -400)];

		expect(debtKeptFromPayout(ledger)).toEqual({ ledgerId: second, amountMinorUnits: 400 });
	});
});

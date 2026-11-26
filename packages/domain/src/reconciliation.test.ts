import { describe, expect, it } from "vitest";
import { LedgerEntryType } from "./marketplace";
import { DriftReason, reconcile, transferReversalLedgerId, transferReversalSource } from "./reconciliation";

const charge = { id: "txn_1", sourceId: "ch_1", amountMinorUnits: 8900, feeMinorUnits: 288 };
const transfer = { id: "txn_2", sourceId: "tr_1", amountMinorUnits: -6882, feeMinorUnits: 0 };

describe("reconcile", () => {
	it("finds nothing when every provider movement is in the ledger for the same amount", () => {
		const result = reconcile(
			[charge, transfer],
			[
				{ type: LedgerEntryType.Charge, stripeObjectId: "ch_1", amountMinorUnits: 8900 },
				{ type: LedgerEntryType.Commission, stripeObjectId: "ch_1:sub-1", amountMinorUnits: 518 },
				{ type: LedgerEntryType.Transfer, stripeObjectId: "tr_1", amountMinorUnits: -6882 },
			],
		);
		expect(result).toEqual({ drift: [], unattributedFeesMinorUnits: 0 });
	});

	it("reports movements the ledger lacks or records for a different amount", () => {
		const result = reconcile(
			[charge, transfer, { id: "txn_3", sourceId: "re_1", amountMinorUnits: -1500, feeMinorUnits: 0 }],
			[
				{ type: LedgerEntryType.Charge, stripeObjectId: "ch_1", amountMinorUnits: 8900 },
				{ type: LedgerEntryType.Transfer, stripeObjectId: "tr_1", amountMinorUnits: -6800 },
			],
		);
		expect(result.drift).toEqual([
			{ sourceId: "tr_1", reason: DriftReason.AmountMismatch, providerMinorUnits: -6882, ledgerMinorUnits: -6800 },
			{ sourceId: "re_1", reason: DriftReason.MissingFromLedger, providerMinorUnits: -1500, ledgerMinorUnits: 0 },
		]);
	});

	it("matches a reversal to its own ledger entry, apart from the transfer it reverses", () => {
		const reversal = { id: "txn_7", sourceId: transferReversalSource("tr_1"), amountMinorUnits: 6882, feeMinorUnits: 0 };
		const ledger = [
			{ type: LedgerEntryType.Transfer, stripeObjectId: "tr_1", amountMinorUnits: -6882 },
			{
				type: LedgerEntryType.TransferReversal,
				stripeObjectId: transferReversalLedgerId("tr_1", "trr_1"),
				amountMinorUnits: 6882,
			},
		];

		expect(reconcile([transfer, reversal], ledger).drift).toEqual([]);
		expect(reconcile([reversal], ledger).drift).toEqual([]);
		expect(reconcile([transfer], ledger).drift).toEqual([]);
	});

	it("never counts what a seller owes or repays as a provider movement", () => {
		const reduced = { id: "txn_8", sourceId: "tr_2", amountMinorUnits: -2534, feeMinorUnits: 0 };
		const ledger = [
			{ type: LedgerEntryType.SellerDebt, stripeObjectId: "seller-debt:tr_1", amountMinorUnits: 1000 },
			{ type: LedgerEntryType.SellerDebt, stripeObjectId: "tr_2", amountMinorUnits: 1000 },
			{ type: LedgerEntryType.Transfer, stripeObjectId: "tr_2", amountMinorUnits: -2534 },
			{ type: LedgerEntryType.SellerDebtRecovery, stripeObjectId: "tr_2:kept", amountMinorUnits: -1000 },
		];

		expect(reconcile([reduced], ledger).drift).toEqual([]);
		expect(reconcile([{ ...reduced, sourceId: "seller-debt:tr_1" }], ledger).drift).toEqual([
			{
				sourceId: "seller-debt:tr_1",
				reason: DriftReason.MissingFromLedger,
				providerMinorUnits: -2534,
				ledgerMinorUnits: 0,
			},
		]);
	});

	it("nets a dispute that was withdrawn and later won, and totals fees with no order behind them", () => {
		const result = reconcile(
			[
				{ id: "txn_4", sourceId: "dp_1", amountMinorUnits: -8900, feeMinorUnits: 1500 },
				{ id: "txn_5", sourceId: "dp_1", amountMinorUnits: 8900, feeMinorUnits: -1500 },
				{ id: "txn_6", sourceId: null, amountMinorUnits: -200, feeMinorUnits: 0 },
			],
			[
				{ type: LedgerEntryType.Dispute, stripeObjectId: "dp_1", amountMinorUnits: -8900 },
				{ type: LedgerEntryType.Dispute, stripeObjectId: "dp_1:won", amountMinorUnits: 8900 },
			],
		);
		expect(result).toEqual({ drift: [], unattributedFeesMinorUnits: 200 });
	});
});

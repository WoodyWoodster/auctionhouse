import { describe, expect, it } from "vitest";
import { LedgerEntryType } from "./marketplace";
import { DriftReason, reconcile } from "./reconciliation";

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

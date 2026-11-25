import { type Database, listSubOrdersDueForPayout } from "@auctionhouse/db";
import { PROBLEM_WINDOW_DAYS } from "@auctionhouse/domain";
import { DuePayoutOutcome, payOutIfDue } from "./fulfil-order";
import type { PaymentsGateway } from "./ports";

const MS_PER_DAY = 86_400_000;

export interface PayoutSweep {
	readonly paid: number;
	readonly failed: number;
}

export async function payDueSubOrders(db: Database, payments: PaymentsGateway, now: Date): Promise<PayoutSweep> {
	const due = await listSubOrdersDueForPayout(db, new Date(now.getTime() - PROBLEM_WINDOW_DAYS * MS_PER_DAY));
	let paid = 0;
	let failed = 0;
	for (const subOrderId of due) {
		try {
			if ((await payOutIfDue(db, payments, subOrderId)) === DuePayoutOutcome.PaidOut) {
				paid += 1;
			}
		} catch (error) {
			failed += 1;
			console.error(JSON.stringify({ message: "due_payout_failed", subOrderId, error: String(error) }));
		}
	}
	return { paid, failed };
}

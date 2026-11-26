import { type Database, type HeldSubOrder, listHeldSubOrders } from "@auctionhouse/db";
import { PROBLEM_WINDOW_DAYS } from "@auctionhouse/domain";

const MS_PER_DAY = 86_400_000;

export function viewHeldPayouts(db: Database, now: Date): Promise<HeldSubOrder[]> {
	return listHeldSubOrders(db, new Date(now.getTime() - PROBLEM_WINDOW_DAYS * MS_PER_DAY));
}

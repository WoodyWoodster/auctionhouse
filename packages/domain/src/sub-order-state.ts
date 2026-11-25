import { SubOrderStatus } from "./marketplace";

const ALLOWED: Readonly<Record<SubOrderStatus, readonly SubOrderStatus[]>> = {
	[SubOrderStatus.Pending]: [SubOrderStatus.Paid, SubOrderStatus.Cancelled],
	[SubOrderStatus.Paid]: [SubOrderStatus.Shipped, SubOrderStatus.Refunding],
	[SubOrderStatus.Shipped]: [SubOrderStatus.Delivered, SubOrderStatus.ProblemReported, SubOrderStatus.Refunding],
	[SubOrderStatus.Delivered]: [SubOrderStatus.PayingOut, SubOrderStatus.ProblemReported, SubOrderStatus.Refunding],
	[SubOrderStatus.ProblemReported]: [SubOrderStatus.Delivered, SubOrderStatus.Refunding],
	[SubOrderStatus.PayingOut]: [SubOrderStatus.PaidOut],
	[SubOrderStatus.PaidOut]: [SubOrderStatus.Refunding],
	[SubOrderStatus.Refunding]: [SubOrderStatus.Refunded],
	[SubOrderStatus.Refunded]: [],
	[SubOrderStatus.Cancelled]: [],
};

export function canTransition(from: SubOrderStatus, to: SubOrderStatus): boolean {
	return ALLOWED[from].includes(to);
}

export function assertTransition(from: SubOrderStatus, to: SubOrderStatus): void {
	if (!canTransition(from, to)) {
		throw new Error(`sub-order cannot move from ${from} to ${to}`);
	}
}

import { SubOrderStatus } from "./marketplace";

const ALLOWED: Readonly<Record<SubOrderStatus, readonly SubOrderStatus[]>> = {
	[SubOrderStatus.Pending]: [SubOrderStatus.Paid, SubOrderStatus.Cancelled],
	[SubOrderStatus.Paid]: [SubOrderStatus.Shipped, SubOrderStatus.Refunded],
	[SubOrderStatus.Shipped]: [SubOrderStatus.Delivered, SubOrderStatus.Refunded],
	[SubOrderStatus.Delivered]: [SubOrderStatus.PaidOut, SubOrderStatus.Refunded],
	[SubOrderStatus.PaidOut]: [SubOrderStatus.Refunded],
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

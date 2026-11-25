import {
	cancelPendingOrder,
	type Database,
	findOrderDetails,
	insertLedgerEntries,
	markOrderPaid,
	type NewLedgerEntry,
	setListingQuantity,
	setListingStatus,
} from "@auctionhouse/db";
import { CommitOutcome, LedgerEntryType, ListingStatus, OrderStatus } from "@auctionhouse/domain";
import type { PaymentsGateway } from "./ports";

export const SettlementOutcome = {
	Settled: "settled",
	AlreadySettled: "already_settled",
	NotPaid: "not_paid",
	UnknownOrder: "unknown_order",
	RefundedCancelledOrder: "refunded_cancelled_order",
} as const;
export type SettlementOutcome = (typeof SettlementOutcome)[keyof typeof SettlementOutcome];

export async function settleCheckout(
	db: Database,
	listings: Env["LISTING"],
	carts: Env["CART"],
	payments: PaymentsGateway,
	sessionId: string,
): Promise<SettlementOutcome> {
	const checkout = await payments.getCheckout(sessionId);
	if (!checkout.paid) {
		return SettlementOutcome.NotPaid;
	}
	const details = checkout.orderId ? await findOrderDetails(db, checkout.orderId) : undefined;
	if (!details || !checkout.paymentIntentId || !checkout.chargeId) {
		return SettlementOutcome.UnknownOrder;
	}
	const { order, subOrders, lines } = details;
	if (order.status === OrderStatus.Cancelled) {
		const refundId = await payments.refund({
			chargeId: checkout.chargeId,
			amountMinorUnits: checkout.amountTotalMinorUnits,
			idempotencyKey: `cancelled-order-refund:${order.id}`,
		});
		await insertLedgerEntries(db, [
			{
				orderId: order.id,
				type: LedgerEntryType.Charge,
				currency: order.currency,
				amountMinorUnits: checkout.amountTotalMinorUnits,
				stripeObjectId: checkout.chargeId,
			},
			{
				orderId: order.id,
				type: LedgerEntryType.Refund,
				currency: order.currency,
				amountMinorUnits: -checkout.amountTotalMinorUnits,
				stripeObjectId: refundId,
			},
		]);
		return SettlementOutcome.RefundedCancelledOrder;
	}
	if (order.status !== OrderStatus.Pending) {
		return SettlementOutcome.AlreadySettled;
	}
	if (checkout.amountTotalMinorUnits !== order.totalMinorUnits) {
		throw new Error(`order ${order.id} expected ${order.totalMinorUnits} but checkout charged ${checkout.amountTotalMinorUnits}`);
	}

	const committedHoldIds = new Set<string>();
	const failedSubOrderIds = new Set<string>();
	for (const line of lines) {
		const outcome = await listings.get(listings.idFromName(line.listingId)).commit(line.holdId);
		if (outcome === CommitOutcome.Committed) {
			committedHoldIds.add(line.holdId);
		} else {
			failedSubOrderIds.add(line.subOrderId);
		}
	}
	for (const line of lines) {
		const stock = listings.get(listings.idFromName(line.listingId));
		if (failedSubOrderIds.has(line.subOrderId)) {
			if (committedHoldIds.has(line.holdId)) {
				await stock.uncommit(line.holdId);
			}
			continue;
		}
		const { quantity } = await stock.status();
		await setListingQuantity(db, line.listingId, quantity);
		if (quantity === 0) {
			await setListingStatus(db, line.listingId, ListingStatus.Active, ListingStatus.Sold);
		}
	}

	const entries: NewLedgerEntry[] = [
		{
			orderId: order.id,
			type: LedgerEntryType.Charge,
			currency: order.currency,
			amountMinorUnits: order.totalMinorUnits,
			stripeObjectId: checkout.chargeId,
		},
	];
	for (const subOrder of subOrders) {
		if (failedSubOrderIds.has(subOrder.id)) {
			const amountMinorUnits = subOrder.itemsMinorUnits + subOrder.shippingMinorUnits;
			const refundId = await payments.refund({
				chargeId: checkout.chargeId,
				amountMinorUnits,
				idempotencyKey: `unavailable-refund:${subOrder.id}`,
			});
			entries.push({
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Refund,
				currency: order.currency,
				amountMinorUnits: -amountMinorUnits,
				stripeObjectId: refundId,
			});
		} else {
			entries.push({
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Commission,
				currency: order.currency,
				amountMinorUnits: subOrder.commissionMinorUnits,
				stripeObjectId: `${checkout.chargeId}:${subOrder.id}`,
			});
		}
	}

	const marked = await markOrderPaid(
		db,
		order.id,
		{
			paymentIntentId: checkout.paymentIntentId,
			chargeId: checkout.chargeId,
			shippingAddress: checkout.shippingAddress,
		},
		[...failedSubOrderIds],
	);
	if (!marked) {
		return SettlementOutcome.AlreadySettled;
	}
	await insertLedgerEntries(db, entries);
	await carts.get(carts.idFromName(order.buyerId)).remove(
		lines.filter((line) => !failedSubOrderIds.has(line.subOrderId)).map((line) => line.listingId),
	);
	return SettlementOutcome.Settled;
}

export async function abandonCheckout(db: Database, listings: Env["LISTING"], orderId: string): Promise<boolean> {
	const details = await findOrderDetails(db, orderId);
	if (!details || details.order.status !== OrderStatus.Pending) {
		return false;
	}
	const cancelled = await cancelPendingOrder(db, orderId);
	if (!cancelled) {
		return false;
	}
	for (const line of details.lines) {
		await listings.get(listings.idFromName(line.listingId)).release(line.holdId);
	}
	return true;
}

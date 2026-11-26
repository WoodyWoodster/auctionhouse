import {
	assertTransition,
	type Currency,
	DeliverySource,
	DisputeStatus,
	type LedgerEntryType,
	OrderStatus,
	type ShippingAddress,
	SubOrderStatus,
} from "@auctionhouse/domain";
import { and, count, desc, like, eq, gte, inArray, isNotNull, isNull, lte, ne, not, notInArray, or, type SQL, sum } from "drizzle-orm";
import type { Database } from "../client";
import {
	ledgerEntry,
	order,
	orderLine,
	reconciliationRun,
	seller,
	stripeEvent,
	subOrder,
	taxThreshold,
	user,
} from "../schema";
import { hasActiveSuspension } from "./suspensions";

export type Order = typeof order.$inferSelect;
export type SubOrder = typeof subOrder.$inferSelect;
export type OrderLine = typeof orderLine.$inferSelect;

export interface OrderDetails {
	readonly order: Order;
	readonly subOrders: readonly SubOrder[];
	readonly lines: readonly OrderLine[];
}

export interface NewOrderLine {
	readonly listingId: string;
	readonly holdId: string;
	readonly titleSnapshot: string;
	readonly quantity: number;
	readonly unitPriceMinorUnits: number;
}

export interface NewSubOrder {
	readonly sellerId: string;
	readonly itemsMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly commissionMinorUnits: number;
	readonly sellerTransferMinorUnits: number;
	readonly lines: readonly NewOrderLine[];
}

export interface NewOrder {
	readonly id: string;
	readonly buyerId: string;
	readonly currency: Currency;
	readonly totalMinorUnits: number;
	readonly subOrders: readonly NewSubOrder[];
}

export interface NewLedgerEntry {
	readonly orderId: string;
	readonly subOrderId?: string;
	readonly type: LedgerEntryType;
	readonly currency: Currency;
	readonly amountMinorUnits: number;
	readonly stripeObjectId: string;
}

export class PendingOrderLimitError extends Error {
	constructor() {
		super("buyer has too many pending orders");
	}
}

export async function insertPendingOrder(db: Database, input: NewOrder, maxPendingPerBuyer: number): Promise<void> {
	await db.transaction(async (tx) => {
		await tx.select({ id: user.id }).from(user).where(eq(user.id, input.buyerId)).for("update");
		const pending = await tx
			.select({ total: count() })
			.from(order)
			.where(and(eq(order.buyerId, input.buyerId), eq(order.status, OrderStatus.Pending)));
		if ((pending[0]?.total ?? 0) >= maxPendingPerBuyer) {
			throw new PendingOrderLimitError();
		}
		await tx.insert(order).values({
			id: input.id,
			buyerId: input.buyerId,
			currency: input.currency,
			totalMinorUnits: input.totalMinorUnits,
			status: OrderStatus.Pending,
		});
		for (const { lines, ...amounts } of input.subOrders) {
			const inserted = await tx
				.insert(subOrder)
				.values({ ...amounts, orderId: input.id, status: SubOrderStatus.Pending })
				.returning({ id: subOrder.id });
			const created = inserted[0];
			if (!created) {
				throw new Error("sub-order insert returned no row");
			}
			await tx.insert(orderLine).values(lines.map((line) => ({ ...line, subOrderId: created.id })));
		}
	});
}

export async function attachCheckoutSession(db: Database, orderId: string, sessionId: string): Promise<void> {
	await db.update(order).set({ stripeCheckoutSessionId: sessionId }).where(eq(order.id, orderId));
}

export async function findOrderDetails(db: Database, orderId: string): Promise<OrderDetails | undefined> {
	const orders = await db.select().from(order).where(eq(order.id, orderId)).limit(1);
	const found = orders[0];
	if (!found) {
		return undefined;
	}
	const subOrders = await db.select().from(subOrder).where(eq(subOrder.orderId, orderId));
	const lines =
		subOrders.length === 0
			? []
			: await db
					.select()
					.from(orderLine)
					.where(
						inArray(
							orderLine.subOrderId,
							subOrders.map((row) => row.id),
						),
					);
	return { order: found, subOrders, lines };
}

export async function markOrderPaid(
	db: Database,
	orderId: string,
	payment: {
		readonly paymentIntentId: string;
		readonly chargeId: string;
		readonly shippingAddress: ShippingAddress | null;
	},
	cancelledSubOrderIds: readonly string[],
): Promise<boolean> {
	return db.transaction(async (tx) => {
		const updated = await tx
			.update(order)
			.set({
				status: OrderStatus.Paid,
				stripePaymentIntentId: payment.paymentIntentId,
				stripeChargeId: payment.chargeId,
				paidAt: new Date(),
				shippingName: payment.shippingAddress?.name ?? null,
				shippingLine1: payment.shippingAddress?.line1 ?? null,
				shippingLine2: payment.shippingAddress?.line2 ?? null,
				shippingCity: payment.shippingAddress?.city ?? null,
				shippingState: payment.shippingAddress?.state ?? null,
				shippingPostalCode: payment.shippingAddress?.postalCode ?? null,
				shippingCountry: payment.shippingAddress?.country ?? null,
			})
			.where(and(eq(order.id, orderId), eq(order.status, OrderStatus.Pending)))
			.returning({ id: order.id });
		if (updated.length === 0) {
			return false;
		}
		await tx
			.update(subOrder)
			.set({ status: SubOrderStatus.Paid })
			.where(and(eq(subOrder.orderId, orderId), eq(subOrder.status, SubOrderStatus.Pending)));
		if (cancelledSubOrderIds.length > 0) {
			await tx
				.update(subOrder)
				.set({ status: SubOrderStatus.Cancelled })
				.where(inArray(subOrder.id, [...cancelledSubOrderIds]));
		}
		return true;
	});
}

export async function cancelPendingOrder(db: Database, orderId: string): Promise<boolean> {
	return db.transaction(async (tx) => {
		const updated = await tx
			.update(order)
			.set({ status: OrderStatus.Cancelled })
			.where(and(eq(order.id, orderId), eq(order.status, OrderStatus.Pending)))
			.returning({ id: order.id });
		if (updated.length === 0) {
			return false;
		}
		await tx.update(subOrder).set({ status: SubOrderStatus.Cancelled }).where(eq(subOrder.orderId, orderId));
		return true;
	});
}

export async function insertLedgerEntries(db: Database, entries: readonly NewLedgerEntry[]): Promise<void> {
	if (entries.length === 0) {
		return;
	}
	await db
		.insert(ledgerEntry)
		.values([...entries])
		.onConflictDoNothing();
}

export async function listLedgerEntries(db: Database, orderId: string) {
	return db.select().from(ledgerEntry).where(eq(ledgerEntry.orderId, orderId));
}

export async function beginStripeEvent(db: Database, eventId: string, type: string): Promise<boolean> {
	await db.insert(stripeEvent).values({ id: eventId, type }).onConflictDoNothing();
	const pending = await db
		.select({ id: stripeEvent.id })
		.from(stripeEvent)
		.where(and(eq(stripeEvent.id, eventId), isNull(stripeEvent.processedAt)))
		.limit(1);
	return pending.length === 1;
}

export async function completeStripeEvent(db: Database, eventId: string): Promise<void> {
	await db.update(stripeEvent).set({ processedAt: new Date() }).where(eq(stripeEvent.id, eventId));
}

export interface PendingCheckout {
	readonly orderId: string;
	readonly stripeCheckoutSessionId: string | null;
	readonly listingIds: readonly string[];
}

export async function listPendingCheckouts(db: Database, buyerId: string): Promise<PendingCheckout[]> {
	const rows = await db
		.select({
			orderId: order.id,
			stripeCheckoutSessionId: order.stripeCheckoutSessionId,
			listingId: orderLine.listingId,
		})
		.from(order)
		.innerJoin(subOrder, eq(subOrder.orderId, order.id))
		.innerJoin(orderLine, eq(orderLine.subOrderId, subOrder.id))
		.where(and(eq(order.buyerId, buyerId), eq(order.status, OrderStatus.Pending)));

	const byOrder = new Map<string, { stripeCheckoutSessionId: string | null; listingIds: string[] }>();
	for (const row of rows) {
		const entry = byOrder.get(row.orderId) ?? { stripeCheckoutSessionId: row.stripeCheckoutSessionId, listingIds: [] };
		entry.listingIds.push(row.listingId);
		byOrder.set(row.orderId, entry);
	}
	return [...byOrder].map(([orderId, entry]) => ({ orderId, ...entry }));
}

export interface SubOrderContext {
	readonly subOrder: SubOrder;
	readonly order: Order;
}

export async function findSubOrderContext(db: Database, subOrderId: string): Promise<SubOrderContext | undefined> {
	const rows = await db
		.select({ subOrder, order })
		.from(subOrder)
		.innerJoin(order, eq(order.id, subOrder.orderId))
		.where(eq(subOrder.id, subOrderId))
		.limit(1);
	return rows[0];
}

export async function withSubOrderLocked<Result>(
	db: Database,
	subOrderId: string,
	work: (tx: Database, context: SubOrderContext | undefined) => Promise<Result>,
): Promise<Result> {
	return db.transaction(async (tx) => {
		const rows = await tx
			.select({ subOrder, order })
			.from(subOrder)
			.innerJoin(order, eq(order.id, subOrder.orderId))
			.where(eq(subOrder.id, subOrderId))
			.limit(1)
			.for("update");
		return work(tx, rows[0]);
	});
}

export type SubOrderChanges = Partial<
	Pick<
		SubOrder,
		| "trackingNumber"
		| "carrierTrackerId"
		| "shippedAt"
		| "deliveredAt"
		| "deliverySource"
		| "problemReportedAt"
		| "problemDescription"
		| "paidOutAt"
		| "payoutReversedAt"
		| "stripeTransferId"
	>
>;

export async function transitionSubOrder(
	db: Database,
	subOrderId: string,
	from: SubOrderStatus,
	to: SubOrderStatus,
	changes: SubOrderChanges = {},
): Promise<boolean> {
	assertTransition(from, to);
	const rows = await db
		.update(subOrder)
		.set({ ...changes, status: to })
		.where(and(eq(subOrder.id, subOrderId), eq(subOrder.status, from)))
		.returning({ id: subOrder.id });
	return rows.length === 1;
}

export interface SubOrderSummary {
	readonly subOrder: SubOrder;
	readonly lines: readonly OrderLine[];
	readonly shipTo: ShippingAddress | null;
}

export function shippingAddressOf(row: Order): ShippingAddress | null {
	if (!row.shippingName || !row.shippingLine1 || !row.shippingCity || !row.shippingPostalCode || !row.shippingCountry) {
		return null;
	}
	return {
		name: row.shippingName,
		line1: row.shippingLine1,
		line2: row.shippingLine2,
		city: row.shippingCity,
		state: row.shippingState,
		postalCode: row.shippingPostalCode,
		country: row.shippingCountry,
	};
}

export async function listSubOrdersForSeller(db: Database, sellerId: string): Promise<SubOrderSummary[]> {
	const rows = await db
		.select({ subOrder, order })
		.from(subOrder)
		.innerJoin(order, eq(order.id, subOrder.orderId))
		.where(
			and(
				eq(subOrder.sellerId, sellerId),
				notInArray(subOrder.status, [SubOrderStatus.Pending, SubOrderStatus.Cancelled]),
			),
		)
		.orderBy(desc(subOrder.createdAt));
	if (rows.length === 0) {
		return [];
	}
	const lines = await db
		.select()
		.from(orderLine)
		.where(
			inArray(
				orderLine.subOrderId,
				rows.map((row) => row.subOrder.id),
			),
		);
	return rows.map((row) => ({
		subOrder: row.subOrder,
		lines: lines.filter((line) => line.subOrderId === row.subOrder.id),
		shipTo: shippingAddressOf(row.order),
	}));
}

export interface JurisdictionSales {
	readonly country: string;
	readonly state: string | null;
	readonly orderCount: number;
	readonly salesMinorUnits: number;
}

export async function sumSalesByJurisdiction(db: Database, since: Date): Promise<JurisdictionSales[]> {
	const rows = await db
		.select({
			country: order.shippingCountry,
			state: order.shippingState,
			orderCount: count(),
			salesMinorUnits: sum(order.totalMinorUnits).mapWith(Number),
		})
		.from(order)
		.where(and(eq(order.status, OrderStatus.Paid), gte(order.paidAt, since), isNotNull(order.shippingCountry)))
		.groupBy(order.shippingCountry, order.shippingState);
	return rows.flatMap((row) => (row.country === null ? [] : [{ ...row, country: row.country }]));
}

export type TaxThreshold = typeof taxThreshold.$inferSelect;

export async function listTaxThresholds(db: Database): Promise<TaxThreshold[]> {
	return db.select().from(taxThreshold);
}

export async function listOrdersForBuyer(db: Database, buyerId: string): Promise<Order[]> {
	return db
		.select()
		.from(order)
		.where(and(eq(order.buyerId, buyerId), ne(order.status, OrderStatus.Cancelled)))
		.orderBy(desc(order.createdAt));
}

export async function findOrderByChargeId(db: Database, chargeId: string): Promise<Order | undefined> {
	const rows = await db.select().from(order).where(eq(order.stripeChargeId, chargeId)).limit(1);
	return rows[0];
}

export async function findOrderByDisputeId(db: Database, disputeId: string): Promise<Order | undefined> {
	const rows = await db.select().from(order).where(eq(order.stripeDisputeId, disputeId)).limit(1);
	return rows[0];
}

export async function setOrderDispute(
	db: Database,
	orderId: string,
	dispute: { readonly disputeId: string; readonly status: DisputeStatus },
): Promise<void> {
	await db
		.update(order)
		.set({ stripeDisputeId: dispute.disputeId, disputeStatus: dispute.status })
		.where(eq(order.id, orderId));
}

export async function updateSubOrder(db: Database, subOrderId: string, changes: SubOrderChanges): Promise<void> {
	await db.update(subOrder).set(changes).where(eq(subOrder.id, subOrderId));
}

export async function markOrderFullyRefunded(db: Database, orderId: string): Promise<void> {
	await db
		.update(order)
		.set({ fullyRefundedAt: new Date() })
		.where(and(eq(order.id, orderId), isNull(order.fullyRefundedAt)));
}

export function payoutIsDue(deliveredBefore: Date): SQL | undefined {
	return and(
		eq(subOrder.status, SubOrderStatus.Delivered),
		isNull(order.fullyRefundedAt),
		or(isNull(order.disputeStatus), eq(order.disputeStatus, DisputeStatus.Won)),
		or(eq(subOrder.deliverySource, DeliverySource.Buyer), lte(subOrder.deliveredAt, deliveredBefore)),
	);
}

export function repaymentIsDue(): SQL | undefined {
	return and(
		eq(subOrder.status, SubOrderStatus.PaidOut),
		isNotNull(subOrder.payoutReversedAt),
		isNull(order.fullyRefundedAt),
		eq(order.disputeStatus, DisputeStatus.Won),
	);
}

export async function listSubOrdersDueForPayout(db: Database, deliveredBefore: Date): Promise<string[]> {
	const rows = await db
		.select({ id: subOrder.id })
		.from(subOrder)
		.innerJoin(order, eq(order.id, subOrder.orderId))
		.innerJoin(seller, eq(seller.id, subOrder.sellerId))
		.where(
			or(
				eq(subOrder.status, SubOrderStatus.PayingOut),
				and(or(payoutIsDue(deliveredBefore), repaymentIsDue()), not(hasActiveSuspension(seller.userId))),
			),
		);
	return rows.map((row) => row.id);
}

export async function sumLedger(db: Database, orderId: string, type: LedgerEntryType): Promise<number> {
	const rows = await db
		.select({ total: sum(ledgerEntry.amountMinorUnits).mapWith(Number) })
		.from(ledgerEntry)
		.where(and(eq(ledgerEntry.orderId, orderId), eq(ledgerEntry.type, type)));
	return rows[0]?.total ?? 0;
}

export async function findSubOrderIdByTracker(db: Database, carrierTrackerId: string): Promise<string | undefined> {
	const rows = await db
		.select({ id: subOrder.id })
		.from(subOrder)
		.where(eq(subOrder.carrierTrackerId, carrierTrackerId))
		.limit(1);
	return rows[0]?.id;
}

export type LedgerEntry = typeof ledgerEntry.$inferSelect;

export async function listLedgerEntriesForSources(db: Database, sourceIds: readonly string[]): Promise<LedgerEntry[]> {
	if (sourceIds.length === 0) {
		return [];
	}
	return db
		.select()
		.from(ledgerEntry)
		.where(or(...sourceIds.flatMap((id) => [eq(ledgerEntry.stripeObjectId, id), like(ledgerEntry.stripeObjectId, `${id}:%`)])));
}

export type ReconciliationRun = typeof reconciliationRun.$inferSelect;

export async function insertReconciliationRun(
	db: Database,
	run: Omit<ReconciliationRun, "id" | "createdAt">,
): Promise<void> {
	await db.insert(reconciliationRun).values(run);
}

export async function listReconciliationRuns(db: Database, limit: number): Promise<ReconciliationRun[]> {
	return db.select().from(reconciliationRun).orderBy(desc(reconciliationRun.windowEnd)).limit(limit);
}

export interface OrderContacts {
	readonly order: Order;
	readonly buyer: { readonly name: string; readonly email: string };
	readonly parts: readonly {
		readonly subOrder: SubOrder;
		readonly sellerName: string;
		readonly sellerEmail: string;
		readonly lines: readonly OrderLine[];
	}[];
}

export async function findOrderContacts(db: Database, orderId: string): Promise<OrderContacts | undefined> {
	const details = await findOrderDetails(db, orderId);
	if (!details) {
		return undefined;
	}
	const buyers = await db
		.select({ name: user.name, email: user.email })
		.from(user)
		.where(eq(user.id, details.order.buyerId))
		.limit(1);
	const buyer = buyers[0];
	if (!buyer) {
		return undefined;
	}
	const sellers =
		details.subOrders.length === 0
			? []
			: await db
					.select({ id: seller.id, name: seller.displayName, email: user.email })
					.from(seller)
					.innerJoin(user, eq(user.id, seller.userId))
					.where(
						inArray(
							seller.id,
							details.subOrders.map((row) => row.sellerId),
						),
					);
	return {
		order: details.order,
		buyer,
		parts: details.subOrders.flatMap((subOrder) => {
			const found = sellers.find((row) => row.id === subOrder.sellerId);
			return found
				? [
						{
							subOrder,
							sellerName: found.name,
							sellerEmail: found.email,
							lines: details.lines.filter((line) => line.subOrderId === subOrder.id),
						},
					]
				: [];
		}),
	};
}

export async function findOrderById(db: Database, orderId: string): Promise<Order | undefined> {
	const rows = await db.select().from(order).where(eq(order.id, orderId)).limit(1);
	return rows[0];
}

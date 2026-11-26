import {
	type Database,
	findListingById,
	findOrderDetails,
	findSellerByUserId,
	listLedgerEntries,
	listSubOrdersForSeller,
	schema,
	withDatabase,
} from "@auctionhouse/db";
import {
	Currency,
	DisputeStatus,
	LedgerEntryType,
	ListingCondition,
	ListingStatus,
	MAX_PENDING_CHECKOUTS_PER_BUYER,
	OrderStatus,
	Region,
	SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { abandonCheckout, SettlementOutcome, settleCheckout } from "../src/use-cases/settle-checkout";
import { holdIdFor, startCheckout } from "../src/use-cases/start-checkout";
import { DisputeOutcome, openDispute } from "../src/use-cases/disputes";
import { confirmDelivery, markShipped } from "../src/use-cases/fulfil-order";
import { reviewTaxExposure } from "../src/use-cases/tax-exposure";
import { FAKE_SHIPPING_ADDRESS, type FakePayments, fakePayments } from "./fake-payments";
import { fakeScheduler } from "./fake-scheduler";
import { CERAMICS_ROW } from "./fixtures";

const PRICE = 3200;
const SHIPPING = 600;
const TOTAL = PRICE + SHIPPING;
const COMMISSION = 266;

interface Market {
	readonly db: Database;
	readonly payments: FakePayments;
	readonly listingId: string;
	readonly sellerUserId: string;
	newBuyer(): Promise<string>;
	checkoutAnotherListing(buyerId: string): Promise<void>;
	newListing(): Promise<string>;
	checkout(buyerId: string): Promise<{ orderId: string; sessionId: string }>;
	stock(): Promise<{ quantity: number; held: number; available: number }>;
}

async function newUser(db: Database): Promise<string> {
	const id = crypto.randomUUID();
	await db.insert(schema.user).values({ id, name: "Test User", email: `${id}@example.com` });
	return id;
}

async function market(run: (market: Market) => Promise<void>): Promise<void> {
	await withDatabase(env.DB.connectionString, async (db) => {
		const sellerUserId = await newUser(db);
		const sellers = await db
			.insert(schema.seller)
			.values({
				userId: sellerUserId,
				displayName: "Kiln and Clay",
				region: Region.US,
				traderStatus: TraderStatus.Private,
				stripeAccountId: `acct_fake_${sellerUserId}`,
				transfersActive: true,
			})
			.returning({ id: schema.seller.id });
		const seller = sellers[0];
		if (!seller) throw new Error("seller was not created");
		const listingFields = {
			sellerId: seller.id,
			title: "Hand-thrown stoneware mug",
			description: "Speckled glaze.",
			condition: ListingCondition.New,
			...CERAMICS_ROW,
			status: ListingStatus.Active,
			currency: Currency.USD,
			priceMinorUnits: PRICE,
			shippingMinorUnits: SHIPPING,
			quantity: 1,
		};
		const listings = await db
			.insert(schema.listing)
			.values({
				sellerId: seller.id,
				title: "Hand-thrown stoneware mug",
				description: "Speckled glaze.",
				condition: ListingCondition.New,
				...CERAMICS_ROW,
				status: ListingStatus.Active,
				currency: Currency.USD,
				priceMinorUnits: PRICE,
				shippingMinorUnits: SHIPPING,
				quantity: 1,
			})
			.returning({ id: schema.listing.id });
		const listing = listings[0];
		if (!listing) throw new Error("listing was not created");
		const stub = env.LISTING.get(env.LISTING.idFromName(listing.id));
		await stub.setQuantity(1);
		const payments = fakePayments();
		const newListing = async () => {
			const others = await db.insert(schema.listing).values(listingFields).returning({ id: schema.listing.id });
			const other = others[0];
			if (!other) throw new Error("listing was not created");
			await env.LISTING.get(env.LISTING.idFromName(other.id)).setQuantity(1);
			return other.id;
		};

		await run({
			db,
			payments,
			listingId: listing.id,
			sellerUserId,
			newBuyer: () => newUser(db),
			newListing,
			async checkoutAnotherListing(buyerId) {
				await startCheckout(db, env.LISTING, payments, {
					buyerId,
					listingIds: [await newListing()],
					successUrl: (orderId) => `https://app.example/orders/${orderId}`,
					cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
				});
			},
			stock: () => stub.status(),
			async checkout(buyerId) {
				const started = await startCheckout(db, env.LISTING, payments, {
					buyerId,
					listingIds: [listing.id],
					successUrl: (orderId) => `https://app.example/orders/${orderId}`,
					cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
				});
				return { orderId: started.orderId, sessionId: started.url.replace("https://pay.example/", "") };
			},
		});
	});
}

describe("checkout", () => {
	it("reserves the item, charges item plus shipping, and settles into a paid order", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());

			expect(await m.stock()).toEqual({ quantity: 1, held: 1, available: 0 });
			const request = m.payments.checkouts[0];
			expect(request?.lines.reduce((sum, line) => sum + line.unitAmountMinorUnits * line.quantity, 0)).toBe(TOTAL);
			expect(request?.shipToCountries).toEqual(["US"]);
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Pending);

			m.payments.pay(sessionId);
			expect(await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId)).toBe(SettlementOutcome.Settled);

			const details = await findOrderDetails(m.db, orderId);
			expect(details?.order.status).toBe(OrderStatus.Paid);
			expect(details?.subOrders[0]).toMatchObject({
				status: SubOrderStatus.Paid,
				commissionMinorUnits: COMMISSION,
				sellerTransferMinorUnits: TOTAL - COMMISSION,
			});
			expect(await m.stock()).toEqual({ quantity: 0, held: 0, available: 0 });
			expect((await findListingById(m.db, m.listingId))?.status).toBe(ListingStatus.Sold);

			const ledger = await listLedgerEntries(m.db, orderId);
			expect(ledger.map((entry) => [entry.type, entry.amountMinorUnits]).sort()).toEqual(
				[
					[LedgerEntryType.Charge, TOTAL],
					[LedgerEntryType.Commission, COMMISSION],
				].sort(),
			);
		});
	});

	it("settles a payment only once, however many times it is reported", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			m.payments.pay(sessionId);

			await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId);
			const again = await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId);

			expect(again).toBe(SettlementOutcome.AlreadySettled);
			expect(await listLedgerEntries(m.db, orderId)).toHaveLength(2);
			expect(m.payments.refunds).toHaveLength(0);
		});
	});

	it("does nothing while the payment has not gone through", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			expect(await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId)).toBe(SettlementOutcome.NotPaid);
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Pending);
		});
	});

	it("turns a second buyer away while the first is paying", async () => {
		await market(async (m) => {
			await m.checkout(await m.newBuyer());
			await expect(m.checkout(await m.newBuyer())).rejects.toThrow("listing_unavailable");
			expect(m.payments.checkouts).toHaveLength(1);
		});
	});

	it("does not let sellers buy their own listing", async () => {
		await market(async (m) => {
			await expect(m.checkout(m.sellerUserId)).rejects.toThrow("own_listing");
			expect(await m.stock()).toEqual({ quantity: 1, held: 0, available: 1 });
		});
	});

	it("frees the item and cancels the order when the payment provider fails", async () => {
		await market(async (m) => {
			m.payments.failNextCheckout = true;
			await expect(m.checkout(await m.newBuyer())).rejects.toThrow("payment provider unavailable");
			expect(await m.stock()).toEqual({ quantity: 1, held: 0, available: 1 });

			const retry = await m.checkout(await m.newBuyer());
			expect((await findOrderDetails(m.db, retry.orderId))?.order.status).toBe(OrderStatus.Pending);
		});
	});

	it("frees the item when the buyer abandons checkout", async () => {
		await market(async (m) => {
			const { orderId } = await m.checkout(await m.newBuyer());

			expect(await abandonCheckout(m.db, env.LISTING, orderId)).toBe(true);
			expect(await abandonCheckout(m.db, env.LISTING, orderId)).toBe(false);

			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Cancelled);
			expect(await m.stock()).toEqual({ quantity: 1, held: 0, available: 1 });
		});
	});

	it("refunds in full when a payment arrives after the reservation was lost", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			await env.LISTING.get(env.LISTING.idFromName(m.listingId)).release(holdIdFor(orderId, m.listingId));

			m.payments.pay(sessionId);
			expect(await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId)).toBe(SettlementOutcome.Settled);

			expect(m.payments.refunds).toHaveLength(1);
			expect(m.payments.refunds[0]?.amountMinorUnits).toBe(TOTAL);
			const details = await findOrderDetails(m.db, orderId);
			expect(details?.subOrders[0]?.status).toBe(SubOrderStatus.Cancelled);
			expect((await findListingById(m.db, m.listingId))?.status).toBe(ListingStatus.Active);
			const ledger = await listLedgerEntries(m.db, orderId);
			expect(ledger.reduce((sum, entry) => sum + entry.amountMinorUnits, 0)).toBe(0);
		});
	});

	it("refuses to settle when the amount charged differs from the order total", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			m.payments.pay(sessionId, { amountTotalMinorUnits: TOTAL - 1 });

			await expect(settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId)).rejects.toThrow("expected");
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Pending);
		});
	});

	it("replaces a buyer's earlier unfinished checkout for the same item instead of stacking reservations", async () => {
		await market(async (m) => {
			const buyer = await m.newBuyer();
			const first = await m.checkout(buyer);
			const second = await m.checkout(buyer);

			expect(m.payments.expired).toEqual([first.sessionId]);
			expect((await findOrderDetails(m.db, first.orderId))?.order.status).toBe(OrderStatus.Cancelled);
			expect((await findOrderDetails(m.db, second.orderId))?.order.status).toBe(OrderStatus.Pending);
			expect(await m.stock()).toEqual({ quantity: 1, held: 1, available: 0 });
		});
	});

	it("limits how many items one buyer can hold in unfinished checkouts", async () => {
		await market(async (m) => {
			const buyer = await m.newBuyer();
			await m.checkoutAnotherListing(buyer);
			await m.checkoutAnotherListing(buyer);
			await m.checkoutAnotherListing(buyer);

			await expect(m.checkout(buyer)).rejects.toThrow("too_many_pending_checkouts");
			expect(await m.stock()).toEqual({ quantity: 1, held: 0, available: 1 });
		});
	});

	it("refunds a payment that lands on an order already cancelled", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			await abandonCheckout(m.db, env.LISTING, orderId);

			m.payments.pay(sessionId);
			const outcome = await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId);

			expect(outcome).toBe(SettlementOutcome.RefundedCancelledOrder);
			expect(m.payments.refunds[0]?.amountMinorUnits).toBe(TOTAL);
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Cancelled);
			const ledger = await listLedgerEntries(m.db, orderId);
			expect(ledger.reduce((sum, entry) => sum + entry.amountMinorUnits, 0)).toBe(0);
			expect(await m.stock()).toEqual({ quantity: 1, held: 0, available: 1 });
		});
	});

	it("holds the limit when one buyer starts many checkouts at the same moment", async () => {
		await market(async (m) => {
			const buyer = await m.newBuyer();
			const listingIds = await Promise.all(Array.from({ length: 8 }, () => m.newListing()));

			const attempts = await Promise.allSettled(
				listingIds.map((listingId) =>
					withDatabase(env.DB.connectionString, (db) =>
						startCheckout(db, env.LISTING, m.payments, {
							buyerId: buyer,
							listingIds: [listingId],
							successUrl: (orderId) => `https://app.example/orders/${orderId}`,
							cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
						}),
					),
				),
			);

			const started = attempts.filter((attempt) => attempt.status === "fulfilled");
			expect(started).toHaveLength(MAX_PENDING_CHECKOUTS_PER_BUYER);
			let heldItems = 0;
			for (const listingId of listingIds) {
				heldItems += (await env.LISTING.get(env.LISTING.idFromName(listingId)).status()).held;
			}
			expect(heldItems).toBe(MAX_PENDING_CHECKOUTS_PER_BUYER);
		});
	});

	it("shows a seller their real sales, not checkouts that were abandoned or are still unpaid", async () => {
		await market(async (m) => {
			const seller = await findSellerByUserId(m.db, m.sellerUserId);
			if (!seller) throw new Error("seller was not found");

			const abandoned = await m.checkout(await m.newBuyer());
			await abandonCheckout(m.db, env.LISTING, abandoned.orderId);
			const unpaid = await m.checkout(await m.newBuyer());
			expect(await listSubOrdersForSeller(m.db, seller.id)).toHaveLength(0);

			m.payments.pay(unpaid.sessionId);
			await settleCheckout(m.db, env.LISTING, env.CART, m.payments, unpaid.sessionId);

			const sales = await listSubOrdersForSeller(m.db, seller.id);
			expect(sales).toHaveLength(1);
			expect(sales[0]?.subOrder.status).toBe(SubOrderStatus.Paid);
			expect(sales[0]?.lines[0]?.titleSnapshot).toBe("Hand-thrown stoneware mug");
			expect(sales[0]?.shipTo).toEqual(FAKE_SHIPPING_ADDRESS);
		});
	});

	it("counts paid sales towards the buyer's state for tax thresholds", async () => {
		await market(async (m) => {
			const state = `T${crypto.randomUUID().slice(0, 6)}`;
			const { sessionId } = await m.checkout(await m.newBuyer());
			m.payments.pay(sessionId, { shippingAddress: { ...FAKE_SHIPPING_ADDRESS, state } });
			await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId);

			const exposure = await reviewTaxExposure(m.db, new Date());
			expect(exposure.find((row) => row.state === state)).toEqual({
				country: "US",
				state,
				orderCount: 1,
				salesMinorUnits: TOTAL,
				share: 1 / 200,
				nearingThreshold: false,
			});
		});
	});

	it("freezes an order whose dispute notice arrives before its payment has settled", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			m.payments.pay(sessionId);
			const notice = { chargeId: `ch_fake_${orderId}`, disputeId: `dp_early_${orderId}`, amountMinorUnits: TOTAL };

			expect(await openDispute(m.db, m.payments, { ...notice, fundsWithdrawn: true })).toBe(DisputeOutcome.Recorded);
			expect(await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId)).toBe(SettlementOutcome.Settled);

			const details = await findOrderDetails(m.db, orderId);
			expect(details?.order).toMatchObject({ status: OrderStatus.Paid, disputeStatus: DisputeStatus.Open });
			const subOrderId = details?.subOrders[0]?.id ?? "";
			const scheduler = fakeScheduler();
			await markShipped(m.db, scheduler, null, { sellerUserId: m.sellerUserId, subOrderId, trackingNumber: "1Z999" });
			const buyerId = details?.order.buyerId ?? "";
			await confirmDelivery(m.db, m.payments, scheduler, { buyerId, subOrderId });
			const delivered = await findOrderDetails(m.db, orderId);
			expect(delivered?.subOrders[0]?.status).toBe(SubOrderStatus.Delivered);
			expect(m.payments.transfers).toHaveLength(0);
		});
	});

	it("does not attach a dispute to an order that settled with a different charge", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			m.payments.pay(sessionId);
			await settleCheckout(m.db, env.LISTING, env.CART, m.payments, sessionId);
			m.payments.pay(sessionId, { chargeId: `ch_other_${orderId}` });

			const outcome = await openDispute(m.db, m.payments, {
				chargeId: `ch_other_${orderId}`,
				disputeId: `dp_other_${orderId}`,
				amountMinorUnits: TOTAL,
				fundsWithdrawn: true,
			});
			expect(outcome).toBe(DisputeOutcome.UnknownCharge);
			expect((await findOrderDetails(m.db, orderId))?.order.disputeStatus).toBeNull();
		});
	});
});

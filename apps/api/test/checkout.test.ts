import {
	type Database,
	findListingById,
	findOrderDetails,
	listLedgerEntries,
	schema,
	withDatabase,
} from "@auctionhouse/db";
import {
	Currency,
	LedgerEntryType,
	ListingCondition,
	ListingStatus,
	OrderStatus,
	Region,
	SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { abandonCheckout, SettlementOutcome, settleCheckout } from "../src/use-cases/settle-checkout";
import { holdIdFor, startCheckout } from "../src/use-cases/start-checkout";
import { type FakePayments, fakePayments } from "./fake-payments";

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
		const listings = await db
			.insert(schema.listing)
			.values({
				sellerId: seller.id,
				title: "Hand-thrown stoneware mug",
				description: "Speckled glaze.",
				condition: ListingCondition.New,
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

		await run({
			db,
			payments,
			listingId: listing.id,
			sellerUserId,
			newBuyer: () => newUser(db),
			stock: () => stub.status(),
			async checkout(buyerId) {
				const started = await startCheckout(db, env.LISTING, payments, {
					buyerId,
					listingId: listing.id,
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
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Pending);

			m.payments.pay(sessionId);
			expect(await settleCheckout(m.db, env.LISTING, m.payments, sessionId)).toBe(SettlementOutcome.Settled);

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

			await settleCheckout(m.db, env.LISTING, m.payments, sessionId);
			const again = await settleCheckout(m.db, env.LISTING, m.payments, sessionId);

			expect(again).toBe(SettlementOutcome.AlreadySettled);
			expect(await listLedgerEntries(m.db, orderId)).toHaveLength(2);
			expect(m.payments.refunds).toHaveLength(0);
		});
	});

	it("does nothing while the payment has not gone through", async () => {
		await market(async (m) => {
			const { orderId, sessionId } = await m.checkout(await m.newBuyer());
			expect(await settleCheckout(m.db, env.LISTING, m.payments, sessionId)).toBe(SettlementOutcome.NotPaid);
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
			expect(await settleCheckout(m.db, env.LISTING, m.payments, sessionId)).toBe(SettlementOutcome.Settled);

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

			await expect(settleCheckout(m.db, env.LISTING, m.payments, sessionId)).rejects.toThrow("expected");
			expect((await findOrderDetails(m.db, orderId))?.order.status).toBe(OrderStatus.Pending);
		});
	});
});

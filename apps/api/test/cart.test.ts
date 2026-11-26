import {
	type Database,
	findListingById,
	findOrderDetails,
	listLedgerEntries,
	schema,
	setRegionEnabled,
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
import { describe, expect, it, vi } from "vitest";
import { addToCart, checkOutCart, removeFromCart, viewCart } from "../src/use-cases/cart";
import { settleCheckout } from "../src/use-cases/settle-checkout";
import { startCheckout } from "../src/use-cases/start-checkout";
import { fakePayments } from "./fake-payments";
import { CERAMICS_ROW } from "./fixtures";
import { anonymous, signUp } from "./helpers";

const urls = {
	successUrl: (orderId: string) => `https://app.example/orders/${orderId}`,
	cancelUrl: (orderId: string) => `https://app.example/orders/${orderId}`,
};

async function newUser(db: Database): Promise<string> {
	const id = crypto.randomUUID();
	await db.insert(schema.user).values({ id, name: "Test User", email: `${id}@example.com` });
	return id;
}

async function newSeller(db: Database, displayName: string, region: Region = Region.US) {
	const userId = await newUser(db);
	const rows = await db
		.insert(schema.seller)
		.values({
			userId,
			displayName,
			region,
			traderStatus: TraderStatus.Private,
			stripeAccountId: `acct_fake_${userId}`,
			transfersActive: true,
		})
		.returning({ id: schema.seller.id });
	const seller = rows[0];
	if (!seller) throw new Error("seller was not created");
	return { userId, sellerId: seller.id };
}

async function newListing(
	db: Database,
	sellerId: string,
	title: string,
	price: number,
	shipping: number,
	currency: Currency = Currency.USD,
) {
	const rows = await db
		.insert(schema.listing)
		.values({
			sellerId,
			title,
			description: "Test item.",
			condition: ListingCondition.Used,
			...CERAMICS_ROW,
			status: ListingStatus.Active,
			currency,
			priceMinorUnits: price,
			shippingMinorUnits: shipping,
			quantity: 1,
		})
		.returning({ id: schema.listing.id });
	const listing = rows[0];
	if (!listing) throw new Error("listing was not created");
	await env.LISTING.get(env.LISTING.idFromName(listing.id)).setQuantity(1);
	return listing.id;
}

function stock(listingId: string) {
	return env.LISTING.get(env.LISTING.idFromName(listingId)).status();
}

describe("universal cart", () => {
	it("holds items from several sellers, grouped by seller with a single total", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const luthier = await newSeller(db, "Second Fret");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const bowl = await newListing(db, potter.sellerId, "Serving bowl", 5400, 900);
			const pedal = await newListing(db, luthier.sellerId, "Fuzz pedal", 12000, 1000);
			const buyer = await newUser(db);

			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, pedal);
			await addToCart(db, env.CART, env.LISTING, buyer, bowl);
			await addToCart(db, env.CART, env.LISTING, buyer, mug);

			const cart = await viewCart(db, env.CART, env.LISTING, buyer);
			expect(cart.itemCount).toBe(3);
			expect(cart.groups).toHaveLength(2);
			const potterGroup = cart.groups.find((group) => group.sellerId === potter.sellerId);
			expect(potterGroup?.items.map((item) => item.listing.id)).toEqual([mug, bowl]);
			expect(potterGroup).toMatchObject({ itemsMinorUnits: 8600, shippingMinorUnits: 1500 });
			expect(cart.totalMinorUnits).toBe(8600 + 1500 + 12000 + 1000);

			await removeFromCart(env.CART, env.LISTING, buyer, bowl);
			expect((await viewCart(db, env.CART, env.LISTING, buyer)).itemCount).toBe(2);
		});
	});

	it("refuses a seller's own listing and listings that are not on sale", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const seller = await newSeller(db, "Own Goods");
			const own = await newListing(db, seller.sellerId, "Own item", 1000, 0);
			await expect(addToCart(db, env.CART, env.LISTING, seller.userId, own)).rejects.toThrow("own_listing");
			await expect(addToCart(db, env.CART, env.LISTING, await newUser(db), crypto.randomUUID())).rejects.toThrow(
				"listing_not_found",
			);
		});
	});

	it("takes one payment for the whole cart and splits it into one order per seller", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const luthier = await newSeller(db, "Second Fret");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const bowl = await newListing(db, potter.sellerId, "Serving bowl", 5400, 900);
			const pedal = await newListing(db, luthier.sellerId, "Fuzz pedal", 12000, 1000);
			const buyer = await newUser(db);
			const payments = fakePayments();
			for (const listingId of [mug, bowl, pedal]) {
				await addToCart(db, env.CART, env.LISTING, buyer, listingId);
			}

			const started = await checkOutCart(db, env.CART, env.LISTING, payments, { buyerId: buyer, ...urls });

			expect(payments.checkouts).toHaveLength(1);
			const charged = payments.checkouts[0]?.lines.reduce(
				(sum, line) => sum + line.unitAmountMinorUnits * line.quantity,
				0,
			);
			expect(charged).toBe(23100);
			expect(payments.checkouts[0]?.lines.map((line) => line.name)).toContain("Shipping from Second Fret");
			for (const listingId of [mug, bowl, pedal]) {
				expect(await stock(listingId)).toEqual({ quantity: 1, held: 1, available: 0 });
			}

			const sessionId = started.url.replace("https://pay.example/", "");
			payments.pay(sessionId);
			await settleCheckout(db, env.LISTING, env.CART, payments, sessionId);

			const details = await findOrderDetails(db, started.orderId);
			expect(details?.order).toMatchObject({ status: OrderStatus.Paid, totalMinorUnits: 23100 });
			expect(details?.subOrders).toHaveLength(2);
			const potterOrder = details?.subOrders.find((sub) => sub.sellerId === potter.sellerId);
			const luthierOrder = details?.subOrders.find((sub) => sub.sellerId === luthier.sellerId);
			expect(potterOrder).toMatchObject({
				status: SubOrderStatus.Paid,
				itemsMinorUnits: 8600,
				shippingMinorUnits: 1500,
				commissionMinorUnits: 707,
				sellerTransferMinorUnits: 9393,
			});
			expect(luthierOrder).toMatchObject({ commissionMinorUnits: 910, sellerTransferMinorUnits: 12090 });

			const ledger = await listLedgerEntries(db, started.orderId);
			expect(ledger.filter((entry) => entry.type === LedgerEntryType.Charge)).toHaveLength(1);
			expect(
				ledger
					.filter((entry) => entry.type === LedgerEntryType.Commission)
					.reduce((sum, entry) => sum + entry.amountMinorUnits, 0),
			).toBe(707 + 910);
			for (const listingId of [mug, bowl, pedal]) {
				expect((await findListingById(db, listingId))?.status).toBe(ListingStatus.Sold);
			}
			expect((await viewCart(db, env.CART, env.LISTING, buyer)).itemCount).toBe(0);
		});
	});

	it("marks an item another buyer is paying for as reserved and checks out the rest", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const luthier = await newSeller(db, "Second Fret");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const pedal = await newListing(db, luthier.sellerId, "Fuzz pedal", 12000, 1000);
			const payments = fakePayments();
			const rival = await newUser(db);
			await startCheckout(db, env.LISTING, payments, { buyerId: rival, listingIds: [pedal], ...urls });

			const buyer = await newUser(db);
			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, pedal);

			const cart = await viewCart(db, env.CART, env.LISTING, buyer);
			const items = cart.groups.flatMap((group) => group.items);
			expect(items.find((item) => item.listing.id === pedal)).toMatchObject({ reserved: true, purchasable: false });
			expect(items.find((item) => item.listing.id === mug)).toMatchObject({ reserved: false, purchasable: true });
			expect(cart.totalMinorUnits).toBe(3800);

			const started = await checkOutCart(db, env.CART, env.LISTING, payments, { buyerId: buyer, ...urls });
			expect((await findOrderDetails(db, started.orderId))?.order.totalMinorUnits).toBe(3800);
		});
	});

	it("does not count the buyer's own unfinished payment as someone else's reservation", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const buyer = await newUser(db);
			const payments = fakePayments();
			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await checkOutCart(db, env.CART, env.LISTING, payments, { buyerId: buyer, ...urls });

			const cart = await viewCart(db, env.CART, env.LISTING, buyer);
			expect(cart.purchasableCount).toBe(1);
			expect(cart.groups[0]?.items[0]?.reserved).toBe(false);
		});
	});

	it("leaves sold items in the cart marked as no longer buyable, and checks out the rest", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const bowl = await newListing(db, potter.sellerId, "Serving bowl", 5400, 900);
			const buyer = await newUser(db);
			const payments = fakePayments();
			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, bowl);

			const rival = await newUser(db);
			const rivalCheckout = await startCheckout(db, env.LISTING, payments, {
				buyerId: rival,
				listingIds: [bowl],
				...urls,
			});
			const rivalSession = rivalCheckout.url.replace("https://pay.example/", "");
			payments.pay(rivalSession);
			await settleCheckout(db, env.LISTING, env.CART, payments, rivalSession);

			const cart = await viewCart(db, env.CART, env.LISTING, buyer);
			expect(cart.itemCount).toBe(2);
			expect(cart.purchasableCount).toBe(1);
			expect(cart.totalMinorUnits).toBe(3800);

			const started = await checkOutCart(db, env.CART, env.LISTING, payments, { buyerId: buyer, ...urls });
			expect((await findOrderDetails(db, started.orderId))?.order.totalMinorUnits).toBe(3800);
		});
	});

	it("charges a niche its own fee rate when a rule exists for it", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const verticalId = `test-${crypto.randomUUID()}`;
			const categoryId = `${verticalId}/amps`;
			await db.insert(schema.vertical).values({ id: verticalId, name: "Amps", description: "Test niche.", position: 99 });
			await db.insert(schema.category).values({ id: categoryId, verticalId, name: "Amps", position: 0 });
			await db.insert(schema.conditionGrade).values({
				verticalId,
				id: "used",
				label: "Used",
				description: "Used.",
				condition: ListingCondition.Used,
				position: 0,
			});
			await db.insert(schema.feeRule).values({ verticalId, rateBasisPoints: 500, minimumMinorUnits: 50 });

			const seller = await newSeller(db, "Mixed Goods");
			const mug = await newListing(db, seller.sellerId, "Stoneware mug", 3000, 0);
			const amp = crypto.randomUUID();
			await db.insert(schema.listing).values({
				id: amp,
				sellerId: seller.sellerId,
				title: "Tube amp",
				description: "Test item.",
				verticalId,
				categoryId,
				condition: ListingCondition.Used,
				conditionGrade: "used",
				status: ListingStatus.Active,
				currency: Currency.USD,
				priceMinorUnits: 10000,
				shippingMinorUnits: 0,
				quantity: 1,
			});
			await env.LISTING.get(env.LISTING.idFromName(amp)).setQuantity(1);
			const buyer = await newUser(db);
			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, amp);

			const started = await checkOutCart(db, env.CART, env.LISTING, fakePayments(), { buyerId: buyer, ...urls });
			const details = await findOrderDetails(db, started.orderId);
			expect(details?.subOrders).toHaveLength(1);
			expect(details?.subOrders[0]).toMatchObject({ commissionMinorUnits: 710, sellerTransferMinorUnits: 12290 });
		});
	});

	it("pays once per currency when the cart mixes sellers from two regions", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			await setRegionEnabled(db, Region.UK, true);
			const potter = await newSeller(db, "Kiln and Clay");
			const londoner = await newSeller(db, "Camden Threads", Region.UK);
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const coat = await newListing(db, londoner.sellerId, "Wool overcoat", 9000, 500, Currency.GBP);
			const buyer = await newUser(db);
			const payments = fakePayments();
			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, coat);

			const cart = await viewCart(db, env.CART, env.LISTING, buyer);
			expect(cart.payments).toEqual([
				{ currency: Currency.USD, purchasableCount: 1, totalMinorUnits: 3800 },
				{ currency: Currency.GBP, purchasableCount: 1, totalMinorUnits: 9500 },
			]);
			expect(cart).toMatchObject({ currency: Currency.USD, totalMinorUnits: 3800 });

			const pounds = await checkOutCart(db, env.CART, env.LISTING, payments, {
				buyerId: buyer,
				currency: Currency.GBP,
				...urls,
			});
			expect(payments.checkouts[0]).toMatchObject({ currency: Currency.GBP, shipToCountries: ["GB"] });
			expect((await findOrderDetails(db, pounds.orderId))?.order).toMatchObject({
				currency: Currency.GBP,
				totalMinorUnits: 9500,
			});

			const dollars = await checkOutCart(db, env.CART, env.LISTING, payments, { buyerId: buyer, ...urls });
			expect((await findOrderDetails(db, dollars.orderId))?.order.currency).toBe(Currency.USD);
			expect(payments.checkouts[1]?.shipToCountries).toEqual(["US"]);
			await setRegionEnabled(db, Region.UK, false);
		});
	});

	it("refuses to check out an empty cart", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const buyer = await newUser(db);
			await expect(
				checkOutCart(db, env.CART, env.LISTING, fakePayments(), { buyerId: buyer, ...urls }),
			).rejects.toThrow("cart_empty");
		});
	});

	it("tells the buyer's open devices when their cart changes or an item in it is reserved or sold", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const potter = await newSeller(db, "Kiln and Clay");
			const mug = await newListing(db, potter.sellerId, "Stoneware mug", 3200, 600);
			const buyer = await newUser(db);
			const payments = fakePayments();

			const live = await env.CART.get(env.CART.idFromName(buyer)).fetch("https://cart.example/live", {
				headers: { upgrade: "websocket" },
			});
			expect(live.status).toBe(101);
			const socket = live.webSocket;
			if (!socket) throw new Error("no live connection was opened");
			const messages: string[] = [];
			socket.accept();
			socket.addEventListener("message", (event) => messages.push(String(event.data)));
			const received = async (count: number) => {
				await vi.waitFor(() => expect(messages.length).toBeGreaterThanOrEqual(count));
				return messages.length;
			};

			await addToCart(db, env.CART, env.LISTING, buyer, mug);
			const afterAdd = await received(1);
			expect(JSON.parse(messages[0] ?? "")).toEqual({ type: "changed" });

			const rival = await newUser(db);
			const rivalCheckout = await startCheckout(db, env.LISTING, payments, { buyerId: rival, listingIds: [mug], ...urls });
			const afterReserve = await received(afterAdd + 1);

			const rivalSession = rivalCheckout.url.replace("https://pay.example/", "");
			payments.pay(rivalSession);
			await settleCheckout(db, env.LISTING, env.CART, payments, rivalSession);
			await received(afterReserve + 1);

			socket.close(1000);
		});
	});

	it("sends app buyers back to the app after paying", async () => {
		const buyer = await signUp("Appy");
		const empty = await buyer.request("/api/cart/checkout", { method: "POST", body: { returnTo: "app" } });
		expect(empty.status).toBe(409);
		const orderId = crypto.randomUUID();
		const back = await anonymous(`/api/app-return/orders/${orderId}`);
		expect(back.status).toBe(302);
		expect(back.headers.get("location")).toBe(`krimsy://orders/${orderId}`);
		expect((await anonymous("/api/app-return/orders/not-an-id")).status).toBe(400);
	});

	it("refuses a plain request on the live cart connection and requires sign-in over HTTP", async () => {
		const plain = await env.CART.get(env.CART.idFromName(crypto.randomUUID())).fetch("https://cart.example/live");
		expect(plain.status).toBe(426);
		expect((await anonymous("/api/cart/live")).status).toBe(401);
	});
});

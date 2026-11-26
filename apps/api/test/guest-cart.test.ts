import { type Database, setListingStatus, withDatabase } from "@auctionhouse/db";
import { GUEST_CART_TTL_MS, ListingStatus, MAX_CART_LINES, TraderStatus } from "@auctionhouse/domain";
import { env, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { addToCart, viewCart } from "../src/use-cases/cart";
import { cartKeyOf, newGuestCart, userCart } from "../src/use-cases/cart-owner";
import { startCheckout } from "../src/use-cases/start-checkout";
import { newListing, newSeller, newUser } from "./cart-fixtures";
import { fakePayments } from "./fake-payments";
import { signUp, type Visitor, visitor } from "./helpers";

const GUEST_ADDS_PER_MINUTE = 60;
const PRODUCTION = { BETTER_AUTH_URL: "https://krimsy.example" };

interface CartBody {
	cart: {
		itemCount: number;
		purchasableCount: number;
		totalMinorUnits: number;
		groups: { items: { listing: { id: string }; purchasable: boolean }[] }[];
	};
}

interface MergeBody extends CartBody {
	merged: { addedListingIds: string[]; droppedListingIds: string[] };
}

function seed<Value>(work: (db: Database) => Promise<Value>): Promise<Value> {
	return withDatabase(env.DB.connectionString, work);
}

function shopWith(...titles: string[]): Promise<string[]> {
	return seed(async (db) => {
		const { sellerId } = await newSeller(db, "Kiln and Clay");
		const listingIds: string[] = [];
		for (const title of titles) {
			listingIds.push(await newListing(db, sellerId, title, 3200, 600));
		}
		return listingIds;
	});
}

function add(client: Visitor, listingId: string): Promise<Response> {
	return client.request("/api/cart/items", { method: "POST", body: { listingId } });
}

function merge(client: Visitor, headers: Record<string, string> = {}): Promise<Response> {
	return client.request("/api/cart/merge", { method: "POST", headers });
}

async function listingIdsIn(response: Response): Promise<string[]> {
	const { cart } = await response.json<CartBody>();
	return cart.groups.flatMap((group) => group.items.map((item) => item.listing.id));
}

async function cartOf(client: Visitor): Promise<string[]> {
	const response = await client.request("/api/cart");
	expect(response.status).toBe(200);
	return listingIdsIn(response);
}

function openLiveCart(client: Visitor): Promise<Response> {
	return client.request("/api/cart/live", { headers: { upgrade: "websocket" } });
}

describe("guest cart", () => {
	it("lets a visitor with no account add items, see them with a total, and remove them", async () => {
		const [mug, bowl] = await shopWith("Stoneware mug", "Serving bowl");
		if (!mug || !bowl) throw new Error("listings were not created");
		const guest = visitor();

		const added = await add(guest, mug);
		expect(added.status).toBe(201);
		expect(await listingIdsIn(added)).toEqual([mug]);
		expect((await add(guest, bowl)).status).toBe(201);
		expect((await add(guest, mug)).status).toBe(201);

		const viewed = await guest.request("/api/cart");
		const { cart } = await viewed.json<CartBody>();
		expect(cart).toMatchObject({ itemCount: 2, purchasableCount: 2, totalMinorUnits: 7600 });

		const removed = await guest.request(`/api/cart/items/${bowl}`, { method: "DELETE" });
		expect(removed.status).toBe(200);
		expect(await listingIdsIn(removed)).toEqual([mug]);
		expect(await cartOf(guest)).toEqual([mug]);
	});

	it("shows an empty cart without issuing a cookie until something is added", async () => {
		const guest = visitor();

		const empty = await guest.request("/api/cart");
		expect(empty.status).toBe(200);
		expect((await empty.json<CartBody>()).cart).toMatchObject({ itemCount: 0, groups: [] });
		const missing = await add(guest, crypto.randomUUID());
		expect(missing.status).toBe(404);
		const removed = await guest.request(`/api/cart/items/${crypto.randomUUID()}`, { method: "DELETE" });
		expect(removed.status).toBe(200);

		expect(guest.cookies()).toBe("");
		for (const response of [empty, missing, removed]) {
			expect(response.headers.getSetCookie()).toEqual([]);
		}
	});

	it("identifies the guest with a signed cookie scripts cannot read, locked to the site over HTTPS", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");

		const local = await add(visitor(), mug);
		const [localCookie = ""] = local.headers.getSetCookie();
		expect(localCookie).toMatch(/^krimsy_guest_cart=[0-9a-f-]{36}\.\S+; /);
		expect(localCookie).toContain(`Max-Age=${GUEST_CART_TTL_MS / 1000}`);
		expect(localCookie).toContain("Path=/");
		expect(localCookie).toContain("HttpOnly");
		expect(localCookie).toContain("SameSite=Lax");
		expect(localCookie).not.toContain("Secure");

		const shopper = visitor();
		const live = await shopper.requestAs(PRODUCTION, "/api/cart/items", { method: "POST", body: { listingId: mug } });
		const [liveCookie = ""] = live.headers.getSetCookie();
		expect(liveCookie).toMatch(/^__Host-krimsy_guest_cart=/);
		expect(liveCookie).toContain("Secure");
		expect(liveCookie).toContain("HttpOnly");
		expect(liveCookie).toContain("SameSite=Lax");
		expect(liveCookie).not.toContain("Domain");
		expect(await listingIdsIn(await shopper.requestAs(PRODUCTION, "/api/cart"))).toEqual([mug]);
	});

	it("keeps one guest's cart out of reach of another guest and of a forged cookie", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");
		const owner = visitor();
		const stranger = visitor();
		await add(owner, mug);

		expect(await cartOf(stranger)).toEqual([]);
		expect((await stranger.request(`/api/cart/items/${mug}`, { method: "DELETE" })).status).toBe(200);
		expect(await cartOf(owner)).toEqual([mug]);

		const [name, value = ""] = owner.cookies().split("=");
		const signature = value.slice(value.indexOf("."));
		const forged = { cookie: `${name}=${crypto.randomUUID()}${signature}` };
		expect(await listingIdsIn(await stranger.request("/api/cart", { headers: forged }))).toEqual([]);
		const unsigned = { cookie: `${name}=${value.slice(0, value.indexOf("."))}` };
		expect(await listingIdsIn(await stranger.request("/api/cart", { headers: unsigned }))).toEqual([]);
		const removal = await stranger.request(`/api/cart/items/${mug}`, { method: "DELETE", headers: unsigned });
		expect(await listingIdsIn(removal)).toEqual([]);
		expect((await stranger.request("/api/cart/live", { headers: { ...unsigned, upgrade: "websocket" } })).status).toBe(404);
		expect(await cartOf(owner)).toEqual([mug]);
	});

	it("asks a guest to sign in before paying, and reserves nothing for them", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");
		const guest = visitor();
		await add(guest, mug);

		const refused = await guest.request("/api/cart/checkout", { method: "POST", body: {} });

		expect(refused.status).toBe(401);
		expect(await refused.json()).toEqual({ error: "not_signed_in" });
		expect(await env.LISTING.get(env.LISTING.idFromName(mug)).status()).toEqual({ quantity: 1, held: 0, available: 1 });
		expect(await cartOf(guest)).toEqual([mug]);
	});

	it("moves the guest's items into the account when they sign up, and empties the guest cart", async () => {
		const [mug, bowl] = await shopWith("Stoneware mug", "Serving bowl");
		if (!mug || !bowl) throw new Error("listings were not created");
		const browser = visitor();
		await add(browser, mug);
		await add(browser, bowl);
		const guestCookie = browser.cookies();

		const buyer = await browser.signUp("Mona");
		expect(await cartOf(buyer)).toEqual([]);
		const merged = await merge(buyer);

		expect(merged.status).toBe(200);
		const body = await merged.clone().json<MergeBody>();
		expect(body.merged).toEqual({ addedListingIds: [mug, bowl], droppedListingIds: [] });
		expect(body.cart).toMatchObject({ itemCount: 2, purchasableCount: 2, totalMinorUnits: 7600 });
		expect((await listingIdsIn(merged)).sort()).toEqual([mug, bowl].sort());
		expect(merged.headers.getSetCookie().join()).toMatch(/krimsy_guest_cart=; Max-Age=0/);
		expect(buyer.cookies()).not.toContain("krimsy_guest_cart");
		expect(await listingIdsIn(await visitor().request("/api/cart", { headers: { cookie: guestCookie } }))).toEqual([]);

		const paying = await buyer.request("/api/cart/checkout", { method: "POST", body: {} });
		expect(paying.status).not.toBe(401);
	});

	it("adds only what the account does not already hold when an existing buyer signs in, however often it runs", async () => {
		const [mug, bowl] = await shopWith("Stoneware mug", "Serving bowl");
		if (!mug || !bowl) throw new Error("listings were not created");
		const account = await signUp("Returning");
		await add(account, mug);

		const browser = visitor();
		await add(browser, mug);
		await add(browser, bowl);
		const guestCookie = browser.cookies();
		await browser.signIn(account);

		const first = await merge(browser);
		expect((await first.json<MergeBody>()).merged).toEqual({ addedListingIds: [bowl], droppedListingIds: [] });
		expect((await cartOf(browser)).sort()).toEqual([mug, bowl].sort());

		const again = await merge(browser);
		expect((await again.json<MergeBody>()).merged).toEqual({ addedListingIds: [], droppedListingIds: [] });
		const replayed = await merge(browser, { cookie: `${browser.cookies()}; ${guestCookie}` });
		expect((await replayed.json<MergeBody>()).merged).toEqual({ addedListingIds: [], droppedListingIds: [] });
		expect((await cartOf(account)).sort()).toEqual([mug, bowl].sort());
	});

	it("drops the buyer's own listing and anything no longer on sale when merging", async () => {
		const seller = await signUp("Potter");
		const registered = await seller.request("/api/sellers", {
			method: "POST",
			body: { displayName: "Own Goods", traderStatus: TraderStatus.Private },
		});
		const { seller: shop } = await registered.json<{ seller: { id: string } }>();
		const own = await seed((db) => newListing(db, shop.id, "Own vase", 4000, 0));
		const [sold, kept] = await shopWith("Sold jug", "Serving bowl");
		if (!sold || !kept) throw new Error("listings were not created");

		const browser = visitor();
		for (const listingId of [own, sold, kept]) {
			expect((await add(browser, listingId)).status).toBe(201);
		}
		await seed((db) => setListingStatus(db, sold, ListingStatus.Active, ListingStatus.Sold));
		await browser.signIn(seller);

		const merged = await merge(browser);

		expect((await merged.clone().json<MergeBody>()).merged).toEqual({
			addedListingIds: [kept],
			droppedListingIds: [own, sold],
		});
		expect(await listingIdsIn(merged)).toEqual([kept]);
	});

	it("requires sign-in to merge", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");
		const guest = visitor();
		await add(guest, mug);

		const refused = await merge(guest);

		expect(refused.status).toBe(401);
		expect(await cartOf(guest)).toEqual([mug]);
	});

	it("tells a guest's open pages when their cart changes or an item in it is reserved", async () => {
		const [mug, bowl] = await shopWith("Stoneware mug", "Serving bowl");
		if (!mug || !bowl) throw new Error("listings were not created");
		const guest = visitor();
		expect((await openLiveCart(guest)).status).toBe(404);
		await add(guest, mug);

		const live = await openLiveCart(guest);
		expect(live.status).toBe(101);
		const socket = live.webSocket;
		if (!socket) throw new Error("no live connection was opened");
		const messages: string[] = [];
		let closed = false;
		socket.accept();
		socket.addEventListener("message", (event) => {
			messages.push(String(event.data));
		});
		socket.addEventListener("close", () => {
			closed = true;
		});

		await add(guest, bowl);
		await vi.waitFor(() => expect(messages).toHaveLength(1));
		expect(JSON.parse(messages[0] ?? "")).toEqual({ type: "changed" });

		await seed(async (db) => {
			const rival = await newUser(db);
			await startCheckout(db, env.LISTING, fakePayments(), {
				buyerId: rival,
				listingIds: [mug],
				successUrl: (orderId) => `https://app.example/orders/${orderId}`,
				cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
			});
		});
		await vi.waitFor(() => expect(messages).toHaveLength(2));
		const { cart } = await (await guest.request("/api/cart")).json<CartBody>();
		expect(cart.purchasableCount).toBe(1);

		const buyer = await guest.signUp("Liv");
		await merge(buyer);
		await vi.waitFor(() => expect(closed).toBe(true));
	});

	it("holds no more lines than an account cart", async () => {
		const listingIds = await seed(async (db) => {
			const { sellerId } = await newSeller(db, "Bulk Goods");
			const created: string[] = [];
			for (let index = 0; index <= MAX_CART_LINES; index++) {
				created.push(await newListing(db, sellerId, `Tile ${index}`, 500, 0));
			}
			return created;
		});
		const overflow = listingIds.pop();
		if (!overflow) throw new Error("listings were not created");
		const guest = visitor();
		for (const listingId of listingIds) {
			expect((await add(guest, listingId)).status).toBe(201);
		}

		const refused = await add(guest, overflow);

		expect(refused.status).toBe(409);
		expect(await refused.json()).toEqual({ error: "cart_full" });
		expect(await cartOf(guest)).toHaveLength(MAX_CART_LINES);
	});

	it("slows down an address that keeps adding as a guest, but not a signed-in buyer", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");
		const guest = visitor();
		const statuses: number[] = [];
		for (let attempt = 0; attempt < GUEST_ADDS_PER_MINUTE + 1; attempt++) {
			statuses.push((await add(guest, mug)).status);
		}
		expect(statuses.slice(0, GUEST_ADDS_PER_MINUTE)).toEqual(Array(GUEST_ADDS_PER_MINUTE).fill(201));
		expect(statuses[GUEST_ADDS_PER_MINUTE]).toBe(429);

		const buyer = await guest.signUp("Keen");
		expect((await add(buyer, mug)).status).toBe(201);
	});

	it("forgets a guest cart that has gone unused, and stops watching its listings", async () => {
		const [mug] = await shopWith("Stoneware mug");
		if (!mug) throw new Error("listing was not created");
		await seed(async (db) => {
			const guest = newGuestCart();
			const buyer = userCart(await newUser(db));
			await addToCart(db, env.CART, env.LISTING, guest, mug);
			await addToCart(db, env.CART, env.LISTING, buyer, mug);

			expect(await runDurableObjectAlarm(env.CART.get(env.CART.idFromName(cartKeyOf(buyer))))).toBe(false);
			expect(await runDurableObjectAlarm(env.CART.get(env.CART.idFromName(cartKeyOf(guest))))).toBe(true);

			expect((await viewCart(db, env.CART, env.LISTING, guest)).itemCount).toBe(0);
			expect((await viewCart(db, env.CART, env.LISTING, buyer)).itemCount).toBe(1);
			const watchers = await runInDurableObject(env.LISTING.get(env.LISTING.idFromName(mug)), (_instance, state) =>
				state.storage.sql
					.exec<{ cart_id: string }>("SELECT cart_id FROM watchers")
					.toArray()
					.map((row) => row.cart_id),
			);
			expect(watchers).toEqual([cartKeyOf(buyer)]);
		});
	});
});

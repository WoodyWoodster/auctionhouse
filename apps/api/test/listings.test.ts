import { attachStripeAccount, setTransfersActive, withDatabase } from "@auctionhouse/db";
import { ListingStatus, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import { CERAMICS_BODY, png } from "./fixtures";
import { anonymous, signUp, type TestClient } from "./helpers";

const mug = {
	title: "Hand-thrown stoneware mug",
	description: "Speckled glaze, holds 350 ml.",
	...CERAMICS_BODY,
	priceMinorUnits: 3200,
	shippingMinorUnits: 600,
	quantity: 1,
};

interface SellerBody {
	seller: { id: string; transfersActive: boolean; stripeAccountId: string | null };
}
interface ListingBody {
	listing: { id: string; status: ListingStatus; sellerId: string; currency: string };
}

async function becomeSeller(client: TestClient): Promise<SellerBody["seller"]> {
	const response = await client.request("/api/sellers", {
		method: "POST",
		body: { displayName: "Kiln and Clay", traderStatus: TraderStatus.Private },
	});
	expect(response.status).toBe(201);
	return (await response.json<SellerBody>()).seller;
}

async function createDraft(client: TestClient): Promise<ListingBody["listing"]> {
	const response = await client.request("/api/listings", { method: "POST", body: mug });
	expect(response.status).toBe(201);
	return (await response.json<ListingBody>()).listing;
}

describe("regions", () => {
	it("lists only the regions that are open, and refuses a shop in one that is not", async () => {
		const response = await anonymous("/api/regions");
		const { regions } = await response.clone().json<{ regions: { region: string; currency: string }[] }>();
		expect(regions).toContainEqual({ region: "US", currency: "usd", shipToCountries: ["US"] });
		expect(regions.some((region) => region.region === "EU")).toBe(false);

		const visitor = async (country: string) => {
			const reply = await app.request("/api/regions", { headers: { "cf-ipcountry": country } }, env);
			return reply.json<{ visitor: { country: string | null; region: string | null } }>();
		};
		expect((await visitor("US")).visitor).toEqual({ country: "US", region: "US" });
		expect((await visitor("GB")).visitor).toEqual({ country: "GB", region: null });
		expect((await visitor("XX")).visitor).toEqual({ country: null, region: null });
		expect((await response.clone().json<{ visitor: object }>()).visitor).toEqual({ country: null, region: null });

		const client = await signUp("Eu");
		const refused = await client.request("/api/sellers", {
			method: "POST",
			body: { displayName: "Atelier Nord", traderStatus: TraderStatus.Trader, region: "EU" },
		});
		expect(refused.status).toBe(409);
		expect(await refused.json()).toEqual({ error: "region_unavailable" });
	});
});

describe("unknown API paths", () => {
	it("answers not found without requiring sign-in or touching the database", async () => {
		expect((await anonymous("/api/health/database")).status).toBe(404);
		expect((await anonymous("/api/nothing-here")).status).toBe(404);
	});
});

describe("sellers", () => {
	it("requires sign-in", async () => {
		expect((await anonymous("/api/sellers/me")).status).toBe(401);
	});

	it("registers a signed-in user as a seller exactly once", async () => {
		const client = await signUp("Ada");
		const seller = await becomeSeller(client);
		expect(seller.transfersActive).toBe(false);

		const again = await client.request("/api/sellers", {
			method: "POST",
			body: { displayName: "Second Shop", traderStatus: TraderStatus.Trader },
		});
		expect(again.status).toBe(409);

		const me = await client.request("/api/sellers/me");
		expect((await me.json<SellerBody>()).seller.id).toBe(seller.id);
	});

	it("rejects an invalid seller profile", async () => {
		const client = await signUp("Bea");
		const response = await client.request("/api/sellers", {
			method: "POST",
			body: { displayName: "x", traderStatus: "company" },
		});
		expect(response.status).toBe(400);
	});
});

describe("listings", () => {
	it("only lets sellers create listings", async () => {
		const client = await signUp("Cy");
		const response = await client.request("/api/listings", { method: "POST", body: mug });
		expect(response.status).toBe(403);
	});

	it("rejects fractional or negative prices", async () => {
		const client = await signUp("Dee");
		await becomeSeller(client);
		for (const priceMinorUnits of [0, -5, 19.99]) {
			const response = await client.request("/api/listings", { method: "POST", body: { ...mug, priceMinorUnits } });
			expect(response.status).toBe(400);
		}
	});

	it("keeps a draft private and refuses to publish before the seller can be paid", async () => {
		const client = await signUp("Eli");
		await becomeSeller(client);
		const draft = await createDraft(client);
		expect(draft.status).toBe(ListingStatus.Draft);

		expect((await anonymous(`/api/listings/${draft.id}`)).status).toBe(404);
		const publish = await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		expect(publish.status).toBe(409);
		expect(await publish.json()).toEqual({ error: "seller_not_ready" });
	});

	it("publishes a listing, shows it publicly and stocks it for sale", async () => {
		const client = await signUp("Fay");
		const seller = await becomeSeller(client);
		const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
		await withDatabase(env.DB.connectionString, async (db) => {
			await attachStripeAccount(db, seller.id, stripeAccountId);
			await setTransfersActive(db, stripeAccountId, true);
		});
		const draft = await createDraft(client);

		const withoutPhoto = await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		expect(withoutPhoto.status).toBe(409);
		expect(await withoutPhoto.json()).toEqual({ error: "photos_required", details: { minPhotos: 1 } });

		expect((await client.upload(`/api/listings/${draft.id}/images`, png())).status).toBe(201);
		const publish = await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		expect(publish.status).toBe(200);

		const shown = await anonymous(`/api/listings/${draft.id}`);
		expect(shown.status).toBe(200);
		expect((await shown.json<ListingBody>()).listing.status).toBe(ListingStatus.Active);

		const stock = await env.LISTING.get(env.LISTING.idFromName(draft.id)).status();
		expect(stock).toEqual({ quantity: 1, held: 0, available: 1 });

		const second = await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		expect(second.status).toBe(409);
	});

	it("lets the seller change the title, price and stock of a listing on sale, and nobody else", async () => {
		const client = await signUp("Kit");
		const seller = await becomeSeller(client);
		const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
		await withDatabase(env.DB.connectionString, async (db) => {
			await attachStripeAccount(db, seller.id, stripeAccountId);
			await setTransfersActive(db, stripeAccountId, true);
		});
		const draft = await createDraft(client);
		await client.upload(`/api/listings/${draft.id}/images`, png());
		await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		const changes = { title: "Stoneware mug, speckled", description: "Now with a wider handle.", priceMinorUnits: 2800, quantity: 4 };

		const stranger = await signUp("Lou");
		await becomeSeller(stranger);
		expect((await stranger.request(`/api/listings/${draft.id}`, { method: "PATCH", body: changes })).status).toBe(404);
		const invalid = await client.request(`/api/listings/${draft.id}`, { method: "PATCH", body: { ...changes, priceMinorUnits: 0 } });
		expect(invalid.status).toBe(400);

		expect((await client.request(`/api/listings/${draft.id}`, { method: "PATCH", body: changes })).status).toBe(200);
		const shown = await anonymous(`/api/listings/${draft.id}`);
		expect((await shown.json<{ listing: typeof changes }>()).listing).toMatchObject(changes);
		const stock = await env.LISTING.get(env.LISTING.idFromName(draft.id)).status();
		expect(stock.available).toBe(4);

		const stub = env.LISTING.get(env.LISTING.idFromName(draft.id));
		await stub.hold({ holdId: "edit-hold", cartId: "edit-cart", quantity: 3, ttlMs: 60_000 });
		const tooLow = await client.request(`/api/listings/${draft.id}`, { method: "PATCH", body: { ...changes, title: "Renamed anyway", quantity: 2 } });
		expect(tooLow.status).toBe(409);
		expect(await tooLow.json()).toEqual({ error: "stock_reserved" });
		const { quantity: _unchanged, ...textOnly } = changes;
		expect((await client.request(`/api/listings/${draft.id}`, { method: "PATCH", body: textOnly })).status).toBe(200);
		expect(await stub.status()).toEqual({ quantity: 4, held: 3, available: 1 });

		await client.request(`/api/listings/${draft.id}/withdraw`, { method: "POST" });
		const afterRemoval = await client.request(`/api/listings/${draft.id}`, { method: "PATCH", body: changes });
		expect(afterRemoval.status).toBe(409);
	});

	it("lets the seller take a listing off sale, once, and nobody else", async () => {
		const client = await signUp("Ida");
		const seller = await becomeSeller(client);
		const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
		await withDatabase(env.DB.connectionString, async (db) => {
			await attachStripeAccount(db, seller.id, stripeAccountId);
			await setTransfersActive(db, stripeAccountId, true);
		});
		const draft = await createDraft(client);
		await client.upload(`/api/listings/${draft.id}/images`, png());
		await client.request(`/api/listings/${draft.id}/publish`, { method: "POST" });

		const stranger = await signUp("Jon");
		await becomeSeller(stranger);
		expect((await stranger.request(`/api/listings/${draft.id}/withdraw`, { method: "POST" })).status).toBe(404);
		expect((await anonymous(`/api/listings/${draft.id}`)).status).toBe(200);

		expect((await client.request(`/api/listings/${draft.id}/withdraw`, { method: "POST" })).status).toBe(200);
		expect((await anonymous(`/api/listings/${draft.id}`)).status).toBe(404);
		const browse = await anonymous(`/api/listings?q=${encodeURIComponent(mug.title)}`);
		const shown = (await browse.json<{ listings: { id: string }[] }>()).listings.map((listing) => listing.id);
		expect(shown).not.toContain(draft.id);
		const stock = await env.LISTING.get(env.LISTING.idFromName(draft.id)).status();
		expect(stock.available).toBe(0);

		const again = await client.request(`/api/listings/${draft.id}/withdraw`, { method: "POST" });
		expect(again.status).toBe(409);
		expect(await again.json()).toEqual({ error: "listing_not_on_sale" });
	});

	it("does not let one seller publish another seller's listing", async () => {
		const owner = await signUp("Gus");
		await becomeSeller(owner);
		const draft = await createDraft(owner);

		const other = await signUp("Hal");
		const otherSeller = await becomeSeller(other);
		const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
		await withDatabase(env.DB.connectionString, async (db) => {
			await attachStripeAccount(db, otherSeller.id, stripeAccountId);
			await setTransfersActive(db, stripeAccountId, true);
		});

		const response = await other.request(`/api/listings/${draft.id}/publish`, { method: "POST" });
		expect(response.status).toBe(404);
	});
});

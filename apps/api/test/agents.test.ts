import { attachStripeAccount, setTransfersActive, withDatabase } from "@auctionhouse/db";
import { TraderStatus } from "@auctionhouse/domain";
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import { png } from "./fixtures";
import { anonymous, signUp } from "./helpers";

const MCP_HEADERS = {
	"content-type": "application/json",
	accept: "application/json, text/event-stream",
	host: "localhost",
};

let requestId = 0;

async function rpc(method: string, params: object): Promise<{ result?: unknown; error?: unknown }> {
	requestId += 1;
	const ctx = createExecutionContext();
	const response = await app.request(
		"http://localhost/api/mcp",
		{ method: "POST", headers: MCP_HEADERS, body: JSON.stringify({ jsonrpc: "2.0", id: requestId, method, params }) },
		env,
		ctx,
	);
	await waitOnExecutionContext(ctx);
	const text = await response.text();
	const payload = text.startsWith("{") ? text : (text.split("\n").find((line) => line.startsWith("data: ")) ?? "").slice(6);
	return JSON.parse(payload);
}

async function callTool<Value>(name: string, args: object): Promise<{ isError: boolean; value: Value }> {
	const { result } = await rpc("tools/call", { name, arguments: args });
	const { content, isError } = result as { content: { text: string }[]; isError?: boolean };
	return { isError: isError === true, value: JSON.parse(content[0]?.text ?? "null") };
}

async function publishedPedal(title: string): Promise<string> {
	const client = await signUp("Nat");
	const created = await client.request("/api/sellers", {
		method: "POST",
		body: { displayName: "Pedal Bay", traderStatus: TraderStatus.Private },
	});
	const { seller } = await created.json<{ seller: { id: string } }>();
	const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
	await withDatabase(env.DB.connectionString, async (db) => {
		await attachStripeAccount(db, seller.id, stripeAccountId);
		await setTransfersActive(db, stripeAccountId, true);
	});
	const draft = await client.request("/api/listings", {
		method: "POST",
		body: {
			title,
			description: "Analogue delay with tap tempo.",
			categoryId: "music-gear/effects-pedals",
			conditionGrade: "mint",
			attributes: { brand: "Boss", effect_type: "Delay" },
			priceMinorUnits: 11000,
			shippingMinorUnits: 800,
			quantity: 1,
		},
	});
	const { listing } = await draft.json<{ listing: { id: string } }>();
	await client.upload(`/api/listings/${listing.id}/images`, png());
	await client.request(`/api/listings/${listing.id}/publish`, { method: "POST" });
	return listing.id;
}

interface DescribedListing {
	id: string;
	url: string;
	conditionLabel: string;
	attributes: { key: string; label: string; value: string | number }[];
	imageUrls: string[];
}

describe("MCP server for shopping assistants", () => {
	it("offers read-only tools", async () => {
		const { result } = await rpc("tools/list", {});
		const tools = (result as { tools: { name: string; annotations?: { readOnlyHint?: boolean } }[] }).tools;
		expect(tools.map((tool) => tool.name).sort()).toEqual(["create_cart_link", "get_listing", "list_niches", "search_listings"]);
		expect(tools.every((tool) => tool.annotations?.readOnlyHint === true)).toBe(true);
	});

	it("lets an assistant learn the niches, search, read a listing and build a cart link", async () => {
		const token = `Delay${crypto.randomUUID().slice(0, 8)}`;
		const id = await publishedPedal(`${token} pedal`);

		const niches = await callTool<{ niches: { id: string; filters: { key: string }[] }[] }>("list_niches", {});
		const gear = niches.value.niches.find((niche) => niche.id === "music-gear");
		expect(gear?.filters.map((filter) => filter.key)).toContain("effect_type");

		const search = await callTool<{ total: number; listings: DescribedListing[] }>("search_listings", {
			query: token,
			category: "music-gear/effects-pedals",
			filters: { effect_type: ["Delay"] },
			max_price_minor_units: 20000,
		});
		expect(search.value.total).toBe(1);
		expect(search.value.listings[0]).toMatchObject({ id, conditionLabel: "Mint" });

		const shown = await callTool<{ listing: DescribedListing }>("get_listing", { id });
		expect(shown.value.listing.url).toBe(`${env.BETTER_AUTH_URL}/listings/${id}`);
		expect(shown.value.listing.attributes).toContainEqual({ key: "brand", label: "Brand", value: "Boss", unit: null });
		expect(shown.value.listing.imageUrls).toHaveLength(1);

		const link = await callTool<{ cartUrl: string }>("create_cart_link", { listing_ids: [id] });
		expect(link.value.cartUrl).toBe(`${env.BETTER_AUTH_URL}/cart/add?listing=${id}`);
	});

	it("reports a listing that is not for sale as a tool error", async () => {
		const missing = crypto.randomUUID();
		expect(await callTool("get_listing", { id: missing })).toEqual({ isError: true, value: { error: "listing_not_found" } });
		expect(await callTool("create_cart_link", { listing_ids: [missing] })).toEqual({
			isError: true,
			value: { error: "listing_unavailable" },
		});
	});
});

describe("product feed", () => {
	it("lists a niche's items for sale with absolute links", async () => {
		const id = await publishedPedal("Feed test delay pedal");
		const response = await anonymous("/api/feeds/music-gear");
		expect(response.status).toBe(200);
		const feed = await response.json<{ niche: string; total: number; items: DescribedListing[] }>();
		expect(feed.niche).toBe("music-gear");
		const item = feed.items.find((entry) => entry.id === id);
		expect(item?.url).toBe(`${env.BETTER_AUTH_URL}/listings/${id}`);
		expect(item?.imageUrls[0]).toMatch(new RegExp(`^${env.BETTER_AUTH_URL}/api/images/`));
		expect((await anonymous("/api/feeds/typewriters")).status).toBe(404);
	});
});

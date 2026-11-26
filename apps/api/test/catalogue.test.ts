import { attachStripeAccount, schema, setTransfersActive, withDatabase } from "@auctionhouse/db";
import { AttributeIssue, AttributeType, ListingConcern, ListingCondition, ReportStatus, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { screenWith } from "../src/moderation/listing-screener";
import { readSecondOpinion } from "../src/moderation/luna";
import { viewReportQueue } from "../src/use-cases/reports";
import { ScreeningOutcome, screenListing } from "../src/use-cases/screen-listing";
import { png } from "./fixtures";
import { anonymous, signUp, type TestClient } from "./helpers";

interface CatalogueBody {
	catalogue: {
		verticals: { id: string }[];
		categories: { id: string; verticalId: string; parentId: string | null }[];
		conditionGrades: { id: string; verticalId: string }[];
		attributes: { key: string; verticalId: string; categoryId: string | null }[];
	};
}

interface BrowseBody {
	listings: { id: string; title: string; categoryId: string; attributes: Record<string, string | number> }[];
	total: number;
	sort: string;
	facets: { key: string; label: string; options: { value: string; count: number }[] }[];
}

const pedal = {
	title: "Green overdrive pedal",
	description: "Classic mid-hump overdrive.",
	categoryId: "music-gear/effects-pedals",
	conditionGrade: "excellent",
	attributes: { brand: "Ibanez", effect_type: "Overdrive", year: 1981 },
	priceMinorUnits: 9000,
	shippingMinorUnits: 900,
	quantity: 1,
};

async function payableSeller(name: string): Promise<TestClient> {
	const client = await signUp(name);
	const created = await client.request("/api/sellers", {
		method: "POST",
		body: { displayName: `${name}'s shop`, traderStatus: TraderStatus.Private },
	});
	const { seller } = await created.json<{ seller: { id: string } }>();
	const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
	await withDatabase(env.DB.connectionString, async (db) => {
		await attachStripeAccount(db, seller.id, stripeAccountId);
		await setTransfersActive(db, stripeAccountId, true);
	});
	return client;
}

async function publish(client: TestClient, body: object): Promise<string> {
	const created = await client.request("/api/listings", { method: "POST", body });
	expect(created.status).toBe(201);
	const { listing } = await created.json<{ listing: { id: string } }>();
	expect((await client.upload(`/api/listings/${listing.id}/images`, png())).status).toBe(201);
	expect((await client.request(`/api/listings/${listing.id}/publish`, { method: "POST" })).status).toBe(200);
	return listing.id;
}

async function newNiche(): Promise<{ verticalId: string; categoryId: string }> {
	const verticalId = `test-${crypto.randomUUID()}`;
	const categoryId = `${verticalId}/cameras`;
	await withDatabase(env.DB.connectionString, async (db) => {
		await db.insert(schema.vertical).values({
			id: verticalId,
			name: "Film cameras",
			description: "Analogue cameras and lenses.",
			minPhotos: 1,
			position: 99,
		});
		await db.insert(schema.category).values({ id: categoryId, verticalId, name: "Cameras", position: 0 });
		await db.insert(schema.conditionGrade).values([
			{ verticalId, id: "working", label: "Working", description: "Tested.", condition: ListingCondition.Used, position: 0 },
			{ verticalId, id: "untested", label: "Untested", description: "Sold as seen.", condition: ListingCondition.Used, position: 1 },
		]);
		await db.insert(schema.attributeDefinition).values([
			{
				id: `${verticalId}:mount`,
				verticalId,
				key: "mount",
				label: "Lens mount",
				type: AttributeType.Choice,
				required: true,
				facetable: true,
				options: ["M42", "Nikon F", "Canon FD"],
				position: 0,
			},
			{
				id: `${verticalId}:format`,
				verticalId,
				key: "format",
				label: "Film format",
				type: AttributeType.Choice,
				facetable: true,
				options: ["35mm", "120"],
				position: 1,
			},
		]);
	});
	return { verticalId, categoryId };
}

function browse(query: string): Promise<BrowseBody> {
	return anonymous(`/api/listings?${query}`).then((response) => response.json<BrowseBody>());
}

describe("catalogue", () => {
	it("describes the launch niches with their categories, condition scales and attributes", async () => {
		const response = await anonymous("/api/catalogue");
		expect(response.status).toBe(200);
		const { catalogue } = await response.json<CatalogueBody>();
		expect(catalogue.verticals.map((row) => row.id)).toEqual(expect.arrayContaining(["handmade", "fashion", "music-gear"]));
		expect(catalogue.categories.find((row) => row.id === "music-gear/guitars/electric")?.parentId).toBe("music-gear/guitars");
		expect(catalogue.conditionGrades.some((row) => row.verticalId === "music-gear" && row.id === "mint")).toBe(true);
		expect(catalogue.attributes.some((row) => row.categoryId === "music-gear/guitars" && row.key === "handedness")).toBe(true);
	});
});

describe("listing rules per niche", () => {
	it("stores a listing with its niche, category, condition and validated attributes", async () => {
		const client = await payableSeller("Gus");
		const id = await publish(client, pedal);
		const shown = await anonymous(`/api/listings/${id}`);
		expect((await shown.json<{ listing: object }>()).listing).toMatchObject({
			verticalId: "music-gear",
			categoryId: "music-gear/effects-pedals",
			condition: ListingCondition.Used,
			conditionGrade: "excellent",
			attributes: { brand: "Ibanez", effect_type: "Overdrive", year: 1981 },
		});
	});

	it("names every attribute that is missing or not allowed", async () => {
		const client = await payableSeller("Hal");
		const response = await client.request("/api/listings", {
			method: "POST",
			body: { ...pedal, attributes: { effect_type: "Wah", handedness: "Left-handed" } },
		});
		expect(response.status).toBe(422);
		expect(await response.json()).toEqual({
			error: "attributes_invalid",
			details: {
				problems: [
					{ key: "handedness", issue: AttributeIssue.Unknown },
					{ key: "brand", issue: AttributeIssue.Required },
					{ key: "effect_type", issue: AttributeIssue.InvalidChoice },
				],
			},
		});
	});

	it("refuses unknown categories, parent categories and another niche's condition scale", async () => {
		const client = await payableSeller("Ida");
		const attempt = (overrides: object) => client.request("/api/listings", { method: "POST", body: { ...pedal, ...overrides } });

		expect((await attempt({ categoryId: "music-gear/kazoos" })).status).toBe(404);
		expect((await attempt({ categoryId: "music-gear/guitars" })).status).toBe(404);
		const grade = await attempt({ conditionGrade: "new-with-tags" });
		expect(grade.status).toBe(422);
		expect(await grade.json()).toEqual({ error: "condition_grade_invalid" });
	});

	it("requires the maker's declaration where the niche asks for one", async () => {
		const client = await payableSeller("Jo");
		const mug = {
			title: "Stoneware mug",
			description: "Speckled glaze.",
			categoryId: "handmade/ceramics",
			conditionGrade: "made-to-order",
			priceMinorUnits: 3200,
			shippingMinorUnits: 600,
			quantity: 2,
		};
		const refused = await client.request("/api/listings", { method: "POST", body: mug });
		expect(refused.status).toBe(422);
		expect(await refused.json()).toEqual({ error: "declaration_required" });

		const accepted = await client.request("/api/listings", { method: "POST", body: { ...mug, declarationAccepted: true } });
		expect(accepted.status).toBe(201);
		expect((await accepted.json<{ listing: { condition: string } }>()).listing.condition).toBe(ListingCondition.MadeToOrder);
	});
});

describe("a niche added as reference data only", () => {
	it("accepts listings, filters them by facet and counts what each choice would return", async () => {
		const { verticalId, categoryId } = await newNiche();
		const client = await payableSeller("Kit");
		const camera = (title: string, price: number, attributes: object, conditionGrade = "working") => ({
			title,
			description: "A film camera.",
			categoryId,
			conditionGrade,
			attributes,
			priceMinorUnits: price,
			shippingMinorUnits: 1200,
			quantity: 1,
		});
		await publish(client, camera("Pentax Spotmatic", 12000, { mount: "M42", format: "35mm" }));
		await publish(client, camera("Praktica MTL3", 4000, { mount: "M42", format: "35mm" }, "untested"));
		await publish(client, camera("Nikon FM2", 30000, { mount: "Nikon F", format: "35mm" }));
		await publish(client, camera("Kiev 60", 15000, { mount: "M42", format: "120" }));

		const missingMount = await client.request("/api/listings", { method: "POST", body: camera("Canon AE-1", 9000, {}) });
		expect(missingMount.status).toBe(422);

		const all = await browse(`vertical=${verticalId}`);
		expect(all.total).toBe(4);
		expect(all.facets).toEqual([
			{ key: "mount", label: "Lens mount", type: AttributeType.Choice, unit: null, options: [{ value: "M42", count: 3 }, { value: "Nikon F", count: 1 }] },
			{ key: "format", label: "Film format", type: AttributeType.Choice, unit: null, options: [{ value: "35mm", count: 3 }, { value: "120", count: 1 }] },
		]);

		const m42 = await browse(`category=${categoryId}&attr.mount=M42`);
		expect(m42.listings.map((listing) => listing.title).sort()).toEqual(["Kiev 60", "Pentax Spotmatic", "Praktica MTL3"]);
		expect(m42.facets.find((facet) => facet.key === "mount")?.options).toEqual([
			{ value: "M42", count: 3 },
			{ value: "Nikon F", count: 1 },
		]);
		expect(m42.facets.find((facet) => facet.key === "format")?.options).toEqual([
			{ value: "35mm", count: 2 },
			{ value: "120", count: 1 },
		]);

		const either = await browse(`vertical=${verticalId}&attr.mount=M42&attr.mount=Nikon%20F&attr.format=35mm`);
		expect(either.total).toBe(3);

		const cheapWorking = await browse(`vertical=${verticalId}&grade=working&max_price=20000&sort=price_asc`);
		expect(cheapWorking.listings.map((listing) => listing.title)).toEqual(["Pentax Spotmatic", "Kiev 60"]);
	});

	it("finds listings by words in the title or description and forgives a typo", async () => {
		const { verticalId, categoryId } = await newNiche();
		const client = await payableSeller("Lou");
		const base = { categoryId, conditionGrade: "working", attributes: { mount: "M42" }, priceMinorUnits: 5000, shippingMinorUnits: 0, quantity: 1 };
		await publish(client, { ...base, title: "Olympus rangefinder", description: "Compact and quiet." });
		await publish(client, { ...base, title: "Zenit E", description: "Heavy Soviet workhorse with a selenium meter." });

		expect((await browse(`vertical=${verticalId}&q=selenium`)).listings.map((listing) => listing.title)).toEqual(["Zenit E"]);
		const typo = await browse(`vertical=${verticalId}&q=olympos`);
		expect(typo.listings.map((listing) => listing.title)).toEqual(["Olympus rangefinder"]);
		expect(typo.sort).toBe("relevance");
		expect((await browse(`vertical=${verticalId}&q=harpsichord`)).total).toBe(0);
	});

	it("filters a whole niche by an attribute that only some of its categories have", async () => {
		const client = await payableSeller("Rae");
		const token = `Scope${crypto.randomUUID().slice(0, 8)}`;
		const fuzz = await publish(client, {
			...pedal,
			title: `${token} fuzz`,
			attributes: { brand: token, effect_type: "Fuzz" },
		});
		await publish(client, {
			...pedal,
			title: `${token} guitar`,
			categoryId: "music-gear/guitars/electric",
			attributes: { brand: token, handedness: "Left-handed" },
		});

		const everything = await browse(`vertical=music-gear&attr.brand=${token}`);
		expect(everything.total).toBe(2);
		expect(everything.facets.find((facet) => facet.key === "effect_type")?.options).toEqual([{ value: "Fuzz", count: 1 }]);
		expect(everything.facets.find((facet) => facet.key === "handedness")?.options).toEqual([
			{ value: "Left-handed", count: 1 },
		]);

		const fuzzOnly = await browse(`vertical=music-gear&attr.brand=${token}&attr.effect_type=Fuzz`);
		expect(fuzzOnly.listings.map((listing) => listing.id)).toEqual([fuzz]);

		const guitars = await browse(`category=music-gear/guitars&attr.brand=${token}`);
		expect(guitars.facets.map((facet) => facet.key)).toEqual(["brand", "handedness"]);
	});

	it("answers not found for a niche or category that does not exist", async () => {
		expect((await anonymous("/api/listings?vertical=typewriters")).status).toBe(404);
		expect((await anonymous("/api/listings?category=music-gear/kazoos")).status).toBe(404);
	});
});

describe("automated listing screening", () => {
	const moderator = (flagged: boolean) => ({ review: async () => ({ flagged, categories: flagged ? ["S9"] : [] }) });

	it("takes a flagged listing off sale for staff to review, and leaves clear listings alone", async () => {
		const client = await payableSeller("Sia");
		const flaggedId = await publish(client, pedal);
		const clearId = await publish(client, pedal);
		const stock = (id: string) => env.LISTING.get(env.LISTING.idFromName(id)).status();

		await withDatabase(env.DB.connectionString, async (db) => {
			expect(await screenListing(db, env.LISTING, moderator(true), flaggedId)).toBe(ScreeningOutcome.Removed);
			expect(await screenListing(db, env.LISTING, moderator(true), flaggedId)).toBe(ScreeningOutcome.Skipped);
			expect(await screenListing(db, env.LISTING, moderator(false), clearId)).toBe(ScreeningOutcome.Clear);

			const queue = await viewReportQueue(db, ReportStatus.Open);
			const flagged = queue.filter((row) => row.report.listingId === flaggedId);
			expect(flagged).toHaveLength(1);
			expect(flagged[0]?.report).toMatchObject({ source: "automated", reporterId: null, reason: "prohibited" });
			expect(queue.some((row) => row.report.listingId === clearId)).toBe(false);
		});
		expect((await anonymous(`/api/listings/${flaggedId}`)).status).toBe(404);
		expect((await stock(flaggedId)).available).toBe(0);
		expect((await anonymous(`/api/listings/${clearId}`)).status).toBe(200);

		const mine = await client.request("/api/sellers/me/listings");
		const { listings } = await mine.json<{ listings: { id: string; removalReason: string | null }[] }>();
		expect(listings.find((listing) => listing.id === flaggedId)?.removalReason).toContain("S9");
	});

	it("lets the seller ask for a review, and staff put the listing back so screening leaves it alone", async () => {
		const client = await payableSeller("Tom");
		const listingId = await publish(client, pedal);
		const appeal = (body: unknown) => client.request(`/api/listings/${listingId}/appeal`, { method: "POST", body });
		expect((await appeal({ note: "It is an ordinary fuzz pedal." })).status).toBe(409);

		await withDatabase(env.DB.connectionString, async (db) => {
			await screenListing(db, env.LISTING, moderator(true), listingId);
		});
		expect((await appeal({ note: "short" })).status).toBe(400);
		expect((await appeal({ note: "It is an ordinary fuzz pedal." })).status).toBe(201);
		expect((await appeal({ note: "It is an ordinary fuzz pedal." })).status).toBe(409);

		const staff = await signUp("Uma");
		const staffId = (await (await staff.request("/api/auth/get-session")).json<{ user: { id: string } }>()).user.id;
		const asStaff = (path: string, options: { method?: string; body?: unknown } = {}) =>
			staff.requestAs({ ADMIN_USER_IDS: staffId }, path, options);
		const queue = await (await asStaff("/api/admin/reports")).json<{ reports: { report: { id: string; listingId: string; source: string } }[] }>();
		const open = queue.reports.filter((row) => row.report.listingId === listingId);
		expect(open.map((row) => row.report.source).sort()).toEqual(["appeal", "automated"]);
		const appealId = open.find((row) => row.report.source === "appeal")?.report.id;

		expect((await client.request(`/api/admin/reports/${appealId}/restore`, { method: "POST", body: { note: "Fine." } })).status).toBe(404);
		const restored = await asStaff(`/api/admin/reports/${appealId}/restore`, { method: "POST", body: { note: "Ordinary pedal, allowed." } });
		expect(restored.status).toBe(200);
		expect((await anonymous(`/api/listings/${listingId}`)).status).toBe(200);
		expect((await env.LISTING.get(env.LISTING.idFromName(listingId)).status()).available).toBe(pedal.quantity);
		const after = await (await asStaff("/api/admin/reports")).json<{ reports: { report: { listingId: string } }[] }>();
		expect(after.reports.some((row) => row.report.listingId === listingId)).toBe(false);

		await withDatabase(env.DB.connectionString, async (db) => {
			expect(await screenListing(db, env.LISTING, moderator(true), listingId)).toBe(ScreeningOutcome.Flagged);
		});
		expect((await anonymous(`/api/listings/${listingId}`)).status).toBe(200);
	});

	it("asks for a second opinion only when the first model is unsure", async () => {
		const quiet = Object.fromEntries(Object.values(ListingConcern).map((concern) => [concern, 0.03])) as Record<ListingConcern, number>;
		const asked: string[] = [];
		const screener = (weapons: number, opinion: () => Promise<{ prohibited: boolean; rule: ListingConcern | null }>) =>
			screenWith({
				score: async () => ({ ...quiet, [ListingConcern.Weapons]: weapons }),
				secondOpinion: async (listing) => {
					asked.push(listing);
					return opinion();
				},
			});
		const allows = async () => ({ prohibited: false, rule: null });
		const forbids = async () => ({ prohibited: true, rule: ListingConcern.Unsafe });
		const fails = async () => Promise.reject(new Error("model unavailable"));

		expect(await screener(0.05, forbids).review("mug")).toEqual({ flagged: false, categories: [] });
		expect(await screener(0.95, allows).review("pistol")).toEqual({ flagged: true, categories: [ListingConcern.Weapons] });
		expect(asked).toEqual([]);

		expect(await screener(0.47, allows).review("ammo can, empty")).toEqual({ flagged: false, categories: [] });
		expect(await screener(0.47, forbids).review("drop-side crib")).toEqual({ flagged: true, categories: [ListingConcern.Unsafe] });
		expect(await screener(0.47, fails).review("solvent kit")).toEqual({ flagged: true, categories: [ListingConcern.Weapons] });
		expect(asked).toEqual(["ammo can, empty", "drop-side crib", "solvent kit"]);
	});

	it("reads the second model's verdict however it is wrapped", () => {
		expect(readSecondOpinion({ response: '{"prohibited": true, "rule": "wildlife"}' })).toEqual({ prohibited: true, rule: "wildlife" });
		expect(readSecondOpinion({ choices: [{ message: { content: '```json\n{"prohibited": false, "rule": null}\n```' } }] })).toEqual({ prohibited: false, rule: null });
		expect(readSecondOpinion({ response: '{"prohibited": true, "rule": "made up"}' })).toEqual({ prohibited: true, rule: null });
		expect(() => readSecondOpinion({ response: "I cannot say" })).toThrow();
	});
});

describe("shipping profiles", () => {
	it("prices a listing from a saved profile and reprices it when the profile changes", async () => {
		const client = await payableSeller("Ned");
		const created = await client.request("/api/sellers/me/shipping-profiles", {
			method: "POST",
			body: { name: "Small parcel", priceMinorUnits: 700 },
		});
		expect(created.status).toBe(201);
		const { shippingProfile } = await created.json<{ shippingProfile: { id: string } }>();
		const duplicate = await client.request("/api/sellers/me/shipping-profiles", {
			method: "POST",
			body: { name: "Small parcel", priceMinorUnits: 900 },
		});
		expect(duplicate.status).toBe(409);

		const { shippingMinorUnits: _unused, ...withoutShipping } = pedal;
		const id = await publish(client, { ...withoutShipping, shippingProfileId: shippingProfile.id });
		const shown = () =>
			anonymous(`/api/listings/${id}`).then((response) => response.json<{ listing: { shippingMinorUnits: number } }>());
		expect((await shown()).listing.shippingMinorUnits).toBe(700);

		const repriced = await client.request(`/api/sellers/me/shipping-profiles/${shippingProfile.id}`, {
			method: "PATCH",
			body: { priceMinorUnits: 850 },
		});
		expect(repriced.status).toBe(200);
		expect((await shown()).listing.shippingMinorUnits).toBe(850);

		const listed = await client.request("/api/sellers/me/shipping-profiles");
		expect((await listed.json<{ shippingProfiles: object[] }>()).shippingProfiles).toEqual([
			expect.objectContaining({ name: "Small parcel", priceMinorUnits: 850 }),
		]);
	});

	it("shows someone who is not a seller yet an empty list", async () => {
		const visitor = await signUp("Quin");
		const response = await visitor.request("/api/sellers/me/shipping-profiles");
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ shippingProfiles: [] });
	});

	it("refuses another seller's profile and a listing with both or neither kind of shipping price", async () => {
		const owner = await payableSeller("Ola");
		const other = await payableSeller("Pim");
		const created = await owner.request("/api/sellers/me/shipping-profiles", {
			method: "POST",
			body: { name: "Tube", priceMinorUnits: 500 },
		});
		const { shippingProfile } = await created.json<{ shippingProfile: { id: string } }>();
		const { shippingMinorUnits: _unused, ...withoutShipping } = pedal;

		const stolen = await other.request("/api/listings", {
			method: "POST",
			body: { ...withoutShipping, shippingProfileId: shippingProfile.id },
		});
		expect(stolen.status).toBe(404);
		expect((await owner.request("/api/listings", { method: "POST", body: withoutShipping })).status).toBe(400);
		const both = await owner.request("/api/listings", {
			method: "POST",
			body: { ...pedal, shippingProfileId: shippingProfile.id },
		});
		expect(both.status).toBe(400);
		const reprice = await other.request(`/api/sellers/me/shipping-profiles/${shippingProfile.id}`, {
			method: "PATCH",
			body: { priceMinorUnits: 1 },
		});
		expect(reprice.status).toBe(404);
	});
});

describe("shops", () => {
	it("shows a seller's public profile and only their listings", async () => {
		const client = await payableSeller("Mo");
		const id = await publish(client, pedal);
		const { seller } = await (await client.request("/api/sellers/me")).json<{ seller: { id: string } }>();

		const shop = await anonymous(`/api/shops/${seller.id}`);
		expect(shop.status).toBe(200);
		const body = await shop.json<{ shop: Record<string, unknown> }>();
		expect(body.shop).toMatchObject({ id: seller.id, displayName: "Mo's shop" });
		expect(body.shop).not.toHaveProperty("stripeAccountId");
		expect(body.shop).not.toHaveProperty("userId");

		const listings = await browse(`seller=${seller.id}`);
		expect(listings.listings.map((listing) => listing.id)).toEqual([id]);
		expect((await anonymous(`/api/shops/${crypto.randomUUID()}`)).status).toBe(404);
	});
});

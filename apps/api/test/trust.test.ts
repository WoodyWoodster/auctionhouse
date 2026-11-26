import { attachStripeAccount, schema, setTransfersActive, withDatabase } from "@auctionhouse/db";
import {
	Currency,
	ListingStatus,
	MessageConcern,
	OrderStatus,
	ReportReason,
	ReportSource,
	ReportStatus,
	SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { png } from "./fixtures";
import { createMessageScreener, judgeMessage, readScores } from "../src/moderation/jev";
import { sendMessage } from "../src/use-cases/messaging";
import { anonymous, signUp, type TestClient } from "./helpers";
import { reportsAbout, staffQueueEntriesAbout } from "./reports";

const pedal = {
	title: "Tape echo pedal",
	description: "Warm repeats.",
	categoryId: "music-gear/effects-pedals",
	conditionGrade: "excellent",
	attributes: { brand: "Strymon", effect_type: "Delay" },
	priceMinorUnits: 9000,
	shippingMinorUnits: 900,
	quantity: 1,
};

interface Shop {
	readonly client: TestClient;
	readonly sellerId: string;
	readonly listingId: string;
}

async function userId(client: TestClient): Promise<string> {
	const response = await client.request("/api/auth/get-session");
	return (await response.json<{ user: { id: string } }>()).user.id;
}

async function shop(name: string): Promise<Shop> {
	const client = await signUp(name);
	const created = await client.request("/api/sellers", {
		method: "POST",
		body: { displayName: `${name}'s gear`, traderStatus: TraderStatus.Private },
	});
	const { seller } = await created.json<{ seller: { id: string } }>();
	const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
	await withDatabase(env.DB.connectionString, async (db) => {
		await attachStripeAccount(db, seller.id, stripeAccountId);
		await setTransfersActive(db, stripeAccountId, true);
	});
	const draft = await client.request("/api/listings", { method: "POST", body: pedal });
	const { listing } = await draft.json<{ listing: { id: string } }>();
	await client.upload(`/api/listings/${listing.id}/images`, png());
	await client.request(`/api/listings/${listing.id}/publish`, { method: "POST" });
	return { client, sellerId: seller.id, listingId: listing.id };
}

async function asAdmin(client: TestClient, path: string, options: { method?: string; body?: unknown } = {}) {
	return client.requestAs({ ADMIN_USER_IDS: await userId(client) }, path, options);
}

async function deliveredSubOrder(buyerId: string, sellerId: string, status: SubOrderStatus): Promise<string> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const [order] = await db
			.insert(schema.order)
			.values({ buyerId, status: OrderStatus.Paid, currency: Currency.USD, totalMinorUnits: 9900 })
			.returning({ id: schema.order.id });
		if (!order) throw new Error("order was not created");
		const [subOrder] = await db
			.insert(schema.subOrder)
			.values({
				orderId: order.id,
				sellerId,
				status,
				itemsMinorUnits: 9000,
				shippingMinorUnits: 900,
				commissionMinorUnits: 693,
				sellerTransferMinorUnits: 9207,
			})
			.returning({ id: schema.subOrder.id });
		if (!subOrder) throw new Error("sub-order was not created");
		return subOrder.id;
	});
}

describe("messages between buyer and seller", () => {
	it("lets a buyer ask about a listing and the seller reply, tracking what each has read", async () => {
		const seller = await shop("Sam");
		const buyer = await signUp("Tess");

		const started = await buyer.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		expect(started.status).toBe(201);
		const { conversation } = await started.json<{ conversation: { id: string } }>();
		const again = await buyer.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		expect((await again.json<{ conversation: { id: string } }>()).conversation.id).toBe(conversation.id);

		const path = `/api/conversations/${conversation.id}`;
		expect((await buyer.request(`${path}/messages`, { method: "POST", body: { body: "Is the box included?" } })).status).toBe(201);

		const sellerMe = await seller.client.request("/api/me");
		expect(await sellerMe.json()).toMatchObject({ unreadConversations: 1, admin: false });
		const inbox = await seller.client.request("/api/conversations");
		const { conversations } = await inbox.json<{ conversations: { unread: boolean; side: string; lastMessage: string }[] }>();
		expect(conversations[0]).toMatchObject({ unread: true, side: "seller", lastMessage: "Is the box included?" });

		const opened = await seller.client.request(path);
		expect((await opened.json<{ messages: { body: string }[] }>()).messages.map((m) => m.body)).toEqual(["Is the box included?"]);
		expect((await (await seller.client.request("/api/me")).json<{ unreadConversations: number }>()).unreadConversations).toBe(0);

		await seller.client.request(`${path}/messages`, { method: "POST", body: { body: "Yes, box and manual." } });
		expect((await (await buyer.request("/api/me")).json<{ unreadConversations: number }>()).unreadConversations).toBe(1);
	});

	it("keeps a conversation private to its two participants and refuses messaging your own listing", async () => {
		const seller = await shop("Uma");
		const buyer = await signUp("Vic");
		const stranger = await signUp("Wes");
		const started = await buyer.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		const { conversation } = await started.json<{ conversation: { id: string } }>();

		expect((await stranger.request(`/api/conversations/${conversation.id}`)).status).toBe(404);
		const intrusion = await stranger.request(`/api/conversations/${conversation.id}/messages`, {
			method: "POST",
			body: { body: "Hello" },
		});
		expect(intrusion.status).toBe(404);
		expect((await anonymous(`/api/conversations/${conversation.id}`)).status).toBe(401);
		const own = await seller.client.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		expect(own.status).toBe(409);
	});
});

describe("reviews", () => {
	it("lets a buyer review a delivered order once and shows it on the shop", async () => {
		const seller = await shop("Xan");
		const buyer = await signUp("Yas");
		const subOrderId = await deliveredSubOrder(await userId(buyer), seller.sellerId, SubOrderStatus.PaidOut);

		const review = await buyer.request(`/api/sub-orders/${subOrderId}/review`, {
			method: "POST",
			body: { rating: 4, body: "Well packed, as described." },
		});
		expect(review.status).toBe(201);
		const twice = await buyer.request(`/api/sub-orders/${subOrderId}/review`, { method: "POST", body: { rating: 1 } });
		expect(twice.status).toBe(409);

		const shown = await anonymous(`/api/shops/${seller.sellerId}/reviews`);
		expect(await shown.json()).toMatchObject({
			count: 1,
			average: 4,
			reviews: [{ rating: 4, body: "Well packed, as described.", buyerName: "Yas" }],
		});
		const profile = await anonymous(`/api/shops/${seller.sellerId}`);
		expect((await profile.json<{ shop: { reviews: object } }>()).shop.reviews).toEqual({ count: 1, average: 4 });
		const mine = await buyer.request(`/api/reviews/mine?subOrderId=${subOrderId}`);
		expect(await mine.json()).toEqual({ reviewedSubOrderIds: [subOrderId] });
	});

	it("refuses a review before delivery, from someone else, or with a rating out of range", async () => {
		const seller = await shop("Zed");
		const buyer = await signUp("Abe");
		const other = await signUp("Bea");
		const shipped = await deliveredSubOrder(await userId(buyer), seller.sellerId, SubOrderStatus.Shipped);
		const delivered = await deliveredSubOrder(await userId(buyer), seller.sellerId, SubOrderStatus.Delivered);

		expect((await buyer.request(`/api/sub-orders/${shipped}/review`, { method: "POST", body: { rating: 5 } })).status).toBe(409);
		expect((await other.request(`/api/sub-orders/${delivered}/review`, { method: "POST", body: { rating: 5 } })).status).toBe(409);
		expect((await buyer.request(`/api/sub-orders/${delivered}/review`, { method: "POST", body: { rating: 6 } })).status).toBe(400);
	});
});

describe("reports and takedowns", () => {
	it("queues a report for staff, who can remove the listing with a statement of reasons the seller can read", async () => {
		const seller = await shop("Cal");
		const reporter = await signUp("Dee");
		const staff = await signUp("Eve");

		const report = await reporter.request(`/api/listings/${seller.listingId}/reports`, {
			method: "POST",
			body: { reason: ReportReason.Counterfeit, details: "The logo is wrong for this year." },
		});
		expect(report.status).toBe(201);
		const duplicate = await reporter.request(`/api/listings/${seller.listingId}/reports`, {
			method: "POST",
			body: { reason: ReportReason.Other },
		});
		expect(duplicate.status).toBe(409);

		expect((await reporter.request("/api/admin/reports")).status).toBe(404);
		expect((await asAdmin(staff, "/api/admin/reports")).status).toBe(200);
		const [queued, ...others] = await reportsAbout(seller.listingId);
		expect(others).toEqual([]);
		expect(queued).toMatchObject({
			status: ReportStatus.Open,
			source: ReportSource.User,
			reason: ReportReason.Counterfeit,
			details: "The logo is wrong for this year.",
		});
		expect(await staffQueueEntriesAbout(seller.listingId, ReportStatus.Open)).toMatchObject([
			{ report: { id: queued?.id }, listingTitle: pedal.title, listingStatus: ListingStatus.Active, sellerName: "Cal's gear" },
		]);

		const statement = "Removed as a suspected counterfeit under the prohibited items policy.";
		const short = await asAdmin(staff, `/api/admin/reports/${queued?.id}/takedown`, {
			method: "POST",
			body: { statementOfReasons: "Fake." },
		});
		expect(short.status).toBe(400);
		const removed = await asAdmin(staff, `/api/admin/reports/${queued?.id}/takedown`, {
			method: "POST",
			body: { statementOfReasons: statement },
		});
		expect(removed.status).toBe(200);

		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(404);
		expect(await env.LISTING.get(env.LISTING.idFromName(seller.listingId)).status()).toMatchObject({ quantity: 0 });
		const mine = await seller.client.request("/api/sellers/me/listings");
		const { listings } = await mine.json<{ listings: { id: string; status: string; removalReason: string | null }[] }>();
		expect(listings.find((row) => row.id === seller.listingId)).toMatchObject({ status: "removed", removalReason: statement });

		const again = await asAdmin(staff, `/api/admin/reports/${queued?.id}/takedown`, {
			method: "POST",
			body: { statementOfReasons: statement },
		});
		expect(again.status).toBe(409);
		expect(await reportsAbout(seller.listingId)).toMatchObject([
			{ status: ReportStatus.ActionTaken, resolutionNote: statement },
		]);
		expect(await staffQueueEntriesAbout(seller.listingId, ReportStatus.Open)).toEqual([]);
		expect(await staffQueueEntriesAbout(seller.listingId, ReportStatus.ActionTaken)).toMatchObject([
			{ report: { id: queued?.id }, listingTitle: pedal.title, listingStatus: ListingStatus.Removed },
		]);
	});

	it("lets staff dismiss a report and leaves the listing for sale", async () => {
		const seller = await shop("Flo");
		const reporter = await signUp("Gil");
		const staff = await signUp("Hana");
		await reporter.request(`/api/listings/${seller.listingId}/reports`, {
			method: "POST",
			body: { reason: ReportReason.Misleading, details: "Photos look stock." },
		});
		const [report] = await reportsAbout(seller.listingId);

		const dismissed = await asAdmin(staff, `/api/admin/reports/${report?.id}/dismiss`, {
			method: "POST",
			body: { note: "Photos are the seller's own." },
		});
		expect(dismissed.status).toBe(200);
		expect(await reportsAbout(seller.listingId)).toMatchObject([
			{ status: ReportStatus.Dismissed, resolutionNote: "Photos are the seller's own." },
		]);
		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(200);
		expect((await asAdmin(staff, "/api/me")).status).toBe(200);
		expect(await (await asAdmin(staff, "/api/me")).json()).toMatchObject({ admin: true });
	});
});

describe("funnel report", () => {
	interface Funnel {
		funnel: { days: number; buyer: { stage: string; count: number }[]; seller: { stage: string; count: number }[] };
	}
	const stage = (report: Funnel, name: string) =>
		[...report.funnel.buyer, ...report.funnel.seller].find((step) => step.stage === name)?.count ?? 0;

	it("counts listing views and adds to cart, and is for staff only", async () => {
		const seller = await shop("Ivo");
		const buyer = await signUp("Jan");
		const staff = await signUp("Kai");
		const before = await (await asAdmin(staff, "/api/admin/funnel")).json<Funnel>();

		await anonymous(`/api/listings/${seller.listingId}`);
		await anonymous(`/api/listings/${seller.listingId}`);
		await buyer.request("/api/cart/items", { method: "POST", body: { listingId: seller.listingId } });

		const after = await (await asAdmin(staff, "/api/admin/funnel")).json<Funnel>();
		expect(after.funnel.days).toBe(30);
		expect(stage(after, "listing_views") - stage(before, "listing_views")).toBeGreaterThanOrEqual(2);
		expect(stage(after, "adds_to_cart") - stage(before, "adds_to_cart")).toBeGreaterThanOrEqual(1);
		expect(stage(after, "accounts_created")).toBeGreaterThanOrEqual(3);
		expect(stage(after, "sellers_with_listing")).toBeGreaterThanOrEqual(1);
		expect((await buyer.request("/api/admin/funnel")).status).toBe(404);
	});
});

describe("automated message screening", () => {
	const answers = (payOffSite: number) => ({
		answers: {
			[MessageConcern.OffSitePayment]: { type: "noul", noul: payOffSite },
			[MessageConcern.Scam]: { type: "noul", noul: 0.4 },
			[MessageConcern.Abuse]: { type: "noul", noul: 0.02 },
		},
	});

	it("reads a score for every concern, treating a missing answer as zero", () => {
		const concerns = Object.values(MessageConcern);
		expect(readScores(concerns, answers(0.93))).toEqual({
			[MessageConcern.OffSitePayment]: 0.93,
			[MessageConcern.Scam]: 0.4,
			[MessageConcern.Abuse]: 0.02,
			[MessageConcern.Sexual]: 0,
		});
		expect(readScores(concerns, { unexpected: true })[MessageConcern.Scam]).toBe(0);
	});

	it("is off without a key, and otherwise asks through the AI gateway", async () => {
		const gateway = { gateway: () => ({ getUrl: async (provider: string) => `https://gateway.test/acct/gw/${provider}` }) };
		const config = { AI: gateway as unknown as Env["AI"], AI_GATEWAY_ID: "gw", AI_GATEWAY_TOKEN: "gateway-token" };
		expect(createMessageScreener({ ...config, TYPESAFE_API_KEY: "" })).toBeNull();
		expect(createMessageScreener({ ...config, AI_GATEWAY_TOKEN: "", TYPESAFE_API_KEY: "test-key" })).toBeNull();

		const asked: { url: string; headers: Headers; body: { state: unknown; questions: Record<string, unknown> } }[] = [];
		const send: typeof fetch = async (input, init) => {
			asked.push({ url: String(input), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) });
			return Response.json(answers(0.97));
		};
		const screener = createMessageScreener({ ...config, TYPESAFE_API_KEY: "test-key" }, send);

		expect(await screener?.screen("Send it by bank transfer instead")).toEqual({
			concerns: [MessageConcern.OffSitePayment],
			hold: false,
		});
		expect(asked[0]?.url).toBe("https://gateway.test/acct/gw/custom-typesafe/v1/systemone");
		expect(asked[0]?.headers.get("cf-aig-authorization")).toBe("Bearer gateway-token");
		expect(asked[0]?.body.state).toEqual({ message: "Send it by bank transfer instead" });
		expect(Object.keys(asked[0]?.body.questions ?? {}).sort()).toEqual(Object.values(MessageConcern).sort());
	});

	it("holds only messages it is very sure are a scam, abuse or sexual", () => {
		const scores = { [MessageConcern.OffSitePayment]: 0, [MessageConcern.Scam]: 0, [MessageConcern.Abuse]: 0, [MessageConcern.Sexual]: 0 };
		expect(judgeMessage({ ...scores, [MessageConcern.OffSitePayment]: 0.99 })).toEqual({ concerns: [MessageConcern.OffSitePayment], hold: false });
		expect(judgeMessage({ ...scores, [MessageConcern.Scam]: 0.75 })).toEqual({ concerns: [MessageConcern.Scam], hold: false });
		expect(judgeMessage({ ...scores, [MessageConcern.Abuse]: 0.95 })).toEqual({ concerns: [MessageConcern.Abuse], hold: true });
		expect(judgeMessage(scores)).toEqual({ concerns: [], hold: false });
	});

	it("keeps a held message from the other person until staff deliver it, and warns about paying off-site", async () => {
		const seller = await shop("Una");
		const buyer = await signUp("Vic");
		const buyerId = await userId(buyer);
		const started = await buyer.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		const { conversation } = await started.json<{ conversation: { id: string } }>();
		const notified: string[] = [];
		const notifier = { notify: async (id: string) => void notified.push(id) };
		const verdicts: Record<string, { concerns: MessageConcern[]; hold: boolean }> = {
			"Is the box included?": { concerns: [], hold: false },
			"Pay me by gift card and I will knock 20 off.": { concerns: [MessageConcern.OffSitePayment], hold: false },
			"Confirm your account at this link to get paid.": { concerns: [MessageConcern.Scam], hold: true },
		};
		const screener = { screen: async (text: string) => verdicts[text] ?? { concerns: [], hold: false } };
		const broken = { screen: async () => Promise.reject(new Error("model unavailable")) };

		const held = await withDatabase(env.DB.connectionString, async (db) => {
			const say = (body: string, by = screener) => sendMessage(db, notifier, by, { userId: buyerId, conversationId: conversation.id, body });
			await say("Is the box included?");
			await say("Pay me by gift card and I will knock 20 off.");
			expect(await say("Screening is down but this still goes through.", broken)).toMatchObject({ held: false });
			return say("Confirm your account at this link to get paid.");
		});
		expect(held).toMatchObject({ held: true });
		expect(notified).toHaveLength(3);

		type Thread = { messages: { id: string; body: string; held: boolean; paymentWarning: boolean }[] };
		const path = `/api/conversations/${conversation.id}`;
		const sellerSees = await (await seller.client.request(path)).json<Thread>();
		expect(sellerSees.messages.map((m) => m.body)).not.toContain("Confirm your account at this link to get paid.");
		expect(sellerSees.messages.filter((m) => m.paymentWarning).map((m) => m.body)).toEqual(["Pay me by gift card and I will knock 20 off."]);
		expect(sellerSees.messages[0]).not.toHaveProperty("flagCategories");
		const buyerSees = await (await buyer.request(path)).json<Thread>();
		expect(buyerSees.messages.at(-1)).toMatchObject({ body: "Confirm your account at this link to get paid.", held: true });

		expect((await buyer.request("/api/admin/flagged-messages")).status).toBe(404);
		type Flagged = { messages: { messageId: string; concerns: string[]; held: boolean; listingId: string }[] };
		const queue = await (await asAdmin(buyer, "/api/admin/flagged-messages")).json<Flagged>();
		const flagged = queue.messages.filter((message) => message.listingId === seller.listingId);
		expect(flagged.map((message) => [message.concerns, message.held])).toEqual(
			expect.arrayContaining([
				[[MessageConcern.Scam], true],
				[[MessageConcern.OffSitePayment], false],
			]),
		);

		expect((await buyer.request(`/api/admin/messages/${held.id}/release`, { method: "POST" })).status).toBe(404);
		expect((await asAdmin(buyer, `/api/admin/messages/${held.id}/release`, { method: "POST" })).status).toBe(200);
		expect((await asAdmin(buyer, `/api/admin/messages/${held.id}/release`, { method: "POST" })).status).toBe(409);
		const afterRelease = await (await seller.client.request(path)).json<Thread>();
		expect(afterRelease.messages.map((m) => m.body)).toContain("Confirm your account at this link to get paid.");
	});

	it("lists accounts with repeated held messages for staff", async () => {
		const seller = await shop("Wes");
		const sender = await signUp("Xan");
		const senderId = await userId(sender);
		const started = await sender.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		const { conversation } = await started.json<{ conversation: { id: string } }>();
		const holding = { screen: async () => ({ concerns: [MessageConcern.Abuse], hold: true }) };
		const notifier = { notify: async () => {} };
		type Accounts = { accounts: { userId: string; heldMessages: number; removedListings: number }[] };
		const strikes = async () =>
			(await (await asAdmin(sender, "/api/admin/accounts-to-review")).json<Accounts>()).accounts.find((account) => account.userId === senderId);

		await withDatabase(env.DB.connectionString, async (db) => {
			for (const body of ["one", "two"]) {
				await sendMessage(db, notifier, holding, { userId: senderId, conversationId: conversation.id, body });
			}
		});
		expect(await strikes()).toBeUndefined();
		await withDatabase(env.DB.connectionString, async (db) => {
			await sendMessage(db, notifier, holding, { userId: senderId, conversationId: conversation.id, body: "three" });
		});
		expect(await strikes()).toMatchObject({ heldMessages: 3, removedListings: 0 });
	});
});

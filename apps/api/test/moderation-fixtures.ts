import { attachStripeAccount, setTransfersActive, withDatabase } from "@auctionhouse/db";
import { TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import type { EmailMessage, Mailer } from "../src/use-cases/ports";
import { png } from "./fixtures";
import { signUp, type TestClient } from "./helpers";

export const BASE_URL = "https://krimsy.example";

export const pedal = {
	title: "Tape echo pedal",
	description: "Warm repeats.",
	categoryId: "music-gear/effects-pedals",
	conditionGrade: "excellent",
	attributes: { brand: "Strymon", effect_type: "Delay" },
	priceMinorUnits: 9000,
	shippingMinorUnits: 900,
	quantity: 1,
};

export interface SentEmail {
	readonly to: string;
	readonly subject: string;
	readonly text: string;
}

export async function userId(client: TestClient): Promise<string> {
	const response = await client.request("/api/auth/get-session");
	return (await response.json<{ user: { id: string } }>()).user.id;
}

export async function errorCode(response: Response): Promise<string> {
	return (await response.json<{ error: string }>()).error;
}

export function outbox() {
	const sent: EmailMessage[] = [];
	const mailer: Mailer = { send: async (message) => void sent.push(message) };
	return { sent, mailer };
}

function emailBinding() {
	const sent: SentEmail[] = [];
	return { sent, bindings: { EMAIL: { send: async (message: SentEmail) => void sent.push(message) } } };
}

export const UNREACHABLE_EMAIL = {
	EMAIL: { send: async () => Promise.reject(new Error("mail service unavailable")) },
};

export async function staffMember(name: string) {
	const client = await signUp(name);
	const id = await userId(client);
	const delivered = emailBinding();
	return {
		id,
		client,
		sent: delivered.sent,
		get: (path: string) => client.requestAs({ ADMIN_USER_IDS: id }, path),
		post: (path: string, body?: unknown, bindings: Readonly<Record<string, unknown>> = {}) =>
			client.requestAs({ ADMIN_USER_IDS: id, ...delivered.bindings, ...bindings }, path, { method: "POST", body }),
	};
}

export type StaffMember = Awaited<ReturnType<typeof staffMember>>;

export async function publishedListing(client: TestClient, title = pedal.title): Promise<string> {
	const draft = await client.request("/api/listings", { method: "POST", body: { ...pedal, title } });
	const { listing } = await draft.json<{ listing: { id: string } }>();
	await client.upload(`/api/listings/${listing.id}/images`, png());
	await client.request(`/api/listings/${listing.id}/publish`, { method: "POST" });
	return listing.id;
}

export async function shop(name: string) {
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
	return { client, userId: await userId(client), sellerId: seller.id, listingId: await publishedListing(client) };
}

export async function openReportId(staff: StaffMember, listingId: string): Promise<string | undefined> {
	const queue = await staff.get("/api/admin/reports");
	const { reports } = await queue.json<{ reports: { report: { id: string; listingId: string } }[] }>();
	return reports.find((row) => row.report.listingId === listingId)?.report.id;
}

import { withDatabase } from "@auctionhouse/db";
import { MessageConcern, ReportReason } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { sendMessage } from "../src/use-cases/messaging";
import { notifyListingRemoved, notifyMessageHeld } from "../src/use-cases/moderation-notifications";
import { ScreeningOutcome, screenListing } from "../src/use-cases/screen-listing";
import { anonymous, signUp } from "./helpers";
import {
	BASE_URL,
	openReportId,
	outbox,
	shop,
	staffMember,
	UNREACHABLE_EMAIL,
	userId,
} from "./moderation-fixtures";

const REASON = "Removed as a suspected counterfeit under the prohibited items policy.";

describe("emails about moderation decisions", () => {
	it("tells a seller when staff remove a listing, keep it removed after an appeal, or put it back on sale", async () => {
		const staff = await staffMember("Tatum");
		const seller = await shop("Uri");
		const reporter = await signUp("Val");
		const reportId = () => openReportId(staff, seller.listingId);
		const appeal = () =>
			seller.client.request(`/api/listings/${seller.listingId}/appeal`, { method: "POST", body: { note: "It is a genuine pedal." } });
		const upheld = "Reviewed again: the serial number does not match the maker's records.";
		await reporter.request(`/api/listings/${seller.listingId}/reports`, { method: "POST", body: { reason: ReportReason.Counterfeit } });

		await staff.post(`/api/admin/reports/${await reportId()}/takedown`, { statementOfReasons: REASON });
		await appeal();
		await staff.post(`/api/admin/reports/${await reportId()}/takedown`, { statementOfReasons: upheld });
		await appeal();
		await staff.post(`/api/admin/reports/${await reportId()}/restore`, { note: "Seller sent a receipt." });

		expect(staff.sent.map((message) => [message.to, message.subject])).toEqual([
			[seller.client.email, "Your Krimsy listing was taken off sale"],
			[seller.client.email, "Your Krimsy listing stays off sale"],
			[seller.client.email, "Your Krimsy listing is back on sale"],
		]);
		expect(staff.sent[0]?.text).toContain('Your listing "Tape echo pedal" was taken off sale');
		expect(staff.sent[0]?.text).toContain(`Reason: ${REASON}`);
		expect(staff.sent[0]?.text).toContain('choose "Ask for a review"');
		expect(staff.sent[1]?.text).toContain(`Reason: ${upheld}`);
		expect(staff.sent[2]?.text).toContain(`/listings/${seller.listingId}`);
		expect(staff.sent[2]?.text).not.toContain("Seller sent a receipt.");
	});

	it("tells a seller when screening takes a listing off sale automatically, naming the rule", async () => {
		const seller = await shop("Wren");
		const { sent, mailer } = outbox();
		const moderator = { review: async () => ({ flagged: true, categories: ["weapons"] }) };

		await withDatabase(env.DB.connectionString, async (db) => {
			expect(await screenListing(db, env.LISTING, moderator, seller.listingId)).toBe(ScreeningOutcome.Removed);
			await notifyListingRemoved(db, mailer, { listingId: seller.listingId, wasAlreadyRemoved: false }, BASE_URL);
		});

		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({ to: seller.client.email, subject: "Your Krimsy listing was taken off sale" });
		expect(sent[0]?.text).toContain("Our screening matched it to this rule: weapons.");
		expect(sent[0]?.text).toContain(`${BASE_URL}/sell`);
	});

	it("tells the sender when their message is held and when staff deliver it", async () => {
		const staff = await staffMember("Xen");
		const seller = await shop("Yael");
		const sender = await signUp("Zane");
		const senderId = await userId(sender);
		const started = await sender.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } });
		const { conversation } = await started.json<{ conversation: { id: string } }>();
		const holding = { screen: async () => ({ concerns: [MessageConcern.Scam, MessageConcern.Abuse], hold: true }) };
		const { sent, mailer } = outbox();

		const held = await withDatabase(env.DB.connectionString, async (db) => {
			const message = await sendMessage(db, { notify: async () => {} }, holding, {
				userId: senderId,
				conversationId: conversation.id,
				body: "Confirm your account at this link to get paid.",
			});
			await notifyMessageHeld(db, mailer, message.id, BASE_URL);
			return message;
		});
		await staff.post(`/api/admin/messages/${held.id}/release`);

		expect(sent[0]).toMatchObject({ to: sender.email, subject: "Your Krimsy message is being held" });
		expect(sent[0]?.text).toContain("it looked like a scam, abuse or threats");
		expect(sent[0]?.text).toContain(`${BASE_URL}/messages/${conversation.id}`);
		expect(staff.sent.map((message) => [message.to, message.subject])).toEqual([
			[sender.email, "Your held Krimsy message was delivered"],
		]);
	});

	it("removes the listing even when the email cannot be sent", async () => {
		const staff = await staffMember("Cleo");
		const seller = await shop("Dara");
		const reporter = await signUp("Eli");
		await reporter.request(`/api/listings/${seller.listingId}/reports`, { method: "POST", body: { reason: ReportReason.Counterfeit } });

		const removed = await staff.post(
			`/api/admin/reports/${await openReportId(staff, seller.listingId)}/takedown`,
			{ statementOfReasons: REASON },
			UNREACHABLE_EMAIL,
		);

		expect(removed.status).toBe(200);
		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(404);
	});
});

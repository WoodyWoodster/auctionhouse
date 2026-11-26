import {
	type AccountContact,
	type Database,
	findAccountById,
	findActiveSuspension,
	findListingNotice,
	findMessageNotice,
	type ListingNotice,
} from "@auctionhouse/db";
import { MessageConcern } from "@auctionhouse/domain";
import { deliver, link } from "./notifications";
import type { EmailMessage, Mailer } from "./ports";

const PARAGRAPH_BREAK = "\n\n";
const CONCERN_SEPARATOR = ",";
const SELLING_PATH = "/sell";
const RULES_PATH = "/prohibited-items";
const MESSAGE_RULES_PATH = "/prohibited-items#how-messages-are-screened";
const SIGN_IN_PATH = "/sign-in";
const UNSPECIFIED_REASON = "No reason was recorded.";

const CONCERN_DESCRIPTION: Record<MessageConcern, string> = {
	[MessageConcern.OffSitePayment]: "a request to pay outside checkout",
	[MessageConcern.Scam]: "a scam",
	[MessageConcern.Abuse]: "abuse or threats",
	[MessageConcern.Sexual]: "sexual content",
};
const UNNAMED_CONCERN = "something our messaging rules do not allow";

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

function email(to: string, subject: string, paragraphs: readonly string[]): EmailMessage {
	return { to, subject, text: paragraphs.join(PARAGRAPH_BREAK) };
}

function isConcern(value: string): value is MessageConcern {
	return value in CONCERN_DESCRIPTION;
}

function describeConcerns(flagCategories: string | null): string {
	const described = (flagCategories ?? "")
		.split(CONCERN_SEPARATOR)
		.filter(isConcern)
		.map((concern) => CONCERN_DESCRIPTION[concern]);
	return described.length === 0 ? UNNAMED_CONCERN : described.join(", ");
}

function removalEmail(notice: ListingNotice, baseUrl: string): EmailMessage {
	return email(notice.sellerEmail, "Your Krimsy listing was taken off sale", [
		`Hi ${notice.sellerName},`,
		`Your listing "${notice.listingTitle}" was taken off sale. Buyers can no longer see or buy it.`,
		`Reason: ${notice.statementOfReasons ?? UNSPECIFIED_REASON}`,
		'If you think this is a mistake, ask for a review: open the listing in your listings and choose "Ask for a review". A member of our team reads every request and either puts the listing back on sale or explains why it stays removed.',
		`Your listings: ${link(baseUrl, SELLING_PATH)}`,
		`What cannot be sold on Krimsy: ${link(baseUrl, RULES_PATH)}`,
	]);
}

function removalUpheldEmail(notice: ListingNotice, baseUrl: string): EmailMessage {
	return email(notice.sellerEmail, "Your Krimsy listing stays off sale", [
		`Hi ${notice.sellerName},`,
		`A member of our team reviewed your listing "${notice.listingTitle}". It stays off sale.`,
		`Reason: ${notice.statementOfReasons ?? UNSPECIFIED_REASON}`,
		'If you have new information about the item, you can ask for another review: open the listing in your listings and choose "Ask for a review".',
		`Your listings: ${link(baseUrl, SELLING_PATH)}`,
		`What cannot be sold on Krimsy: ${link(baseUrl, RULES_PATH)}`,
	]);
}

export async function notifyListingRemoved(
	db: Database,
	mailer: Mailer,
	removal: { readonly listingId: string; readonly wasAlreadyRemoved: boolean },
	baseUrl: string,
): Promise<void> {
	const notice = await findListingNotice(db, removal.listingId);
	if (notice) {
		await deliver(mailer, [
			removal.wasAlreadyRemoved ? removalUpheldEmail(notice, baseUrl) : removalEmail(notice, baseUrl),
		]);
	}
}

export async function notifyListingRestored(
	db: Database,
	mailer: Mailer,
	listingId: string,
	baseUrl: string,
): Promise<void> {
	const notice = await findListingNotice(db, listingId);
	if (!notice) {
		return;
	}
	await deliver(mailer, [
		email(notice.sellerEmail, "Your Krimsy listing is back on sale", [
			`Hi ${notice.sellerName},`,
			`A member of our team reviewed your listing "${notice.listingTitle}" and put it back on sale. Buyers can see and buy it again.`,
			"You do not need to do anything.",
			`View the listing: ${link(baseUrl, `/listings/${notice.listingId}`)}`,
		]),
	]);
}

export async function notifyMessageHeld(
	db: Database,
	mailer: Mailer,
	messageId: string,
	baseUrl: string,
): Promise<void> {
	const notice = await findMessageNotice(db, messageId);
	if (!notice) {
		return;
	}
	await deliver(mailer, [
		email(notice.senderEmail, "Your Krimsy message is being held", [
			`Hi ${notice.senderName},`,
			`Your message about "${notice.listingTitle}" has not been delivered. The other person cannot see it.`,
			`Reason: our automated screening held it because it looked like ${describeConcerns(notice.flagCategories)}.`,
			"It stays held unless a member of our team clears it. If they do, we will email you and you will not need to send it again.",
			`You can send a different message in the same conversation: ${link(baseUrl, `/messages/${notice.conversationId}`)}`,
			`How messages are screened: ${link(baseUrl, MESSAGE_RULES_PATH)}`,
		]),
	]);
}

export async function notifyMessageDelivered(
	db: Database,
	mailer: Mailer,
	messageId: string,
	baseUrl: string,
): Promise<void> {
	const notice = await findMessageNotice(db, messageId);
	if (!notice) {
		return;
	}
	await deliver(mailer, [
		email(notice.senderEmail, "Your held Krimsy message was delivered", [
			`Hi ${notice.senderName},`,
			`A member of our team reviewed the message you sent about "${notice.listingTitle}" and delivered it. The other person can now read it.`,
			"You do not need to do anything.",
			`See the conversation: ${link(baseUrl, `/messages/${notice.conversationId}`)}`,
		]),
	]);
}

function suspendedEmail(account: AccountContact, statementOfReasons: string, suspendedAt: Date): EmailMessage {
	return email(account.email, "Your Krimsy account has been suspended", [
		`Hi ${account.name},`,
		`Your Krimsy account was suspended on ${dateFormatter.format(suspendedAt)}.`,
		`Reason: ${statementOfReasons}`,
		[
			"While the account is suspended:",
			"- You cannot sign in, list or edit items, send messages or buy.",
			"- Your listings are hidden from buyers.",
			"- Orders buyers have paid for that you have not shipped are cancelled and refunded to the buyers.",
			"- Orders you have already shipped carry on. Payment for them is held until a member of our team reviews it.",
		].join("\n"),
		"If you think this is a mistake, reply to this email and say why. A member of our team will read it.",
	]);
}

export async function notifyAccountSuspended(db: Database, mailer: Mailer, userId: string): Promise<void> {
	const [account, suspension] = await Promise.all([findAccountById(db, userId), findActiveSuspension(db, userId)]);
	if (account && suspension) {
		await deliver(mailer, [suspendedEmail(account, suspension.statementOfReasons, suspension.createdAt)]);
	}
}

export async function notifySuspensionLifted(
	db: Database,
	mailer: Mailer,
	userId: string,
	baseUrl: string,
): Promise<void> {
	const account = await findAccountById(db, userId);
	if (!account) {
		return;
	}
	await deliver(mailer, [
		email(account.email, "Your Krimsy account suspension has been lifted", [
			`Hi ${account.name},`,
			"A member of our team reviewed your Krimsy account and lifted the suspension.",
			[
				"What this means:",
				"- You can sign in again with the same email address and password.",
				"- Listings that were on sale when the account was suspended are back on sale. Listings removed for another reason stay removed.",
				"- Payments still on hold for delivered orders are paid out on the usual schedule.",
				"- Orders that were cancelled and refunded during the suspension stay refunded.",
			].join("\n"),
			`Sign in: ${link(baseUrl, SIGN_IN_PATH)}`,
		]),
	]);
}

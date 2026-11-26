import {
	type Conversation,
	type ConversationSummary,
	countUnreadConversations,
	type Database,
	findConversation,
	findListingById,
	findOrCreateConversation,
	findSellerById,
	findSellerByUserId,
	insertMessage,
	listConversationsFor,
	listMessages,
	type Message,
	markConversationRead,
	releaseMessage,
} from "@auctionhouse/db";
import { ListingStatus, MessageConcern } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { MessageScreener, MessageVerdict } from "./ports";

const CONCERN_SEPARATOR = ",";
const OPEN_TO_QUESTIONS: readonly ListingStatus[] = [ListingStatus.Active, ListingStatus.Sold];
const NOT_SCREENED: MessageVerdict = { concerns: [], hold: false };

export interface MessageView {
	readonly id: string;
	readonly senderId: string;
	readonly body: string;
	readonly createdAt: Date;
	readonly held: boolean;
	readonly paymentWarning: boolean;
}

function viewMessage(row: Message): MessageView {
	const concerns = (row.flagCategories ?? "").split(CONCERN_SEPARATOR);
	return {
		id: row.id,
		senderId: row.senderId,
		body: row.body,
		createdAt: row.createdAt,
		held: row.heldAt !== null,
		paymentWarning: concerns.includes(MessageConcern.OffSitePayment),
	};
}

export const ConversationSide = { Buyer: "buyer", Seller: "seller" } as const;
export type ConversationSide = (typeof ConversationSide)[keyof typeof ConversationSide];

export interface UserNotifier {
	notify(userId: string): Promise<void>;
}

interface Participation {
	readonly conversation: Conversation;
	readonly side: ConversationSide;
	readonly otherUserId: string;
}

async function participate(db: Database, conversationId: string, userId: string): Promise<Participation> {
	const conversation = await findConversation(db, conversationId);
	const seller = conversation ? await findSellerById(db, conversation.sellerId) : undefined;
	if (!conversation || !seller) {
		throw new UseCaseError(UseCaseErrorCode.ConversationNotFound);
	}
	if (conversation.buyerId === userId) {
		return { conversation, side: ConversationSide.Buyer, otherUserId: seller.userId };
	}
	if (seller.userId === userId) {
		return { conversation, side: ConversationSide.Seller, otherUserId: conversation.buyerId };
	}
	throw new UseCaseError(UseCaseErrorCode.ConversationNotFound);
}

export async function startConversation(
	db: Database,
	input: { readonly buyerId: string; readonly listingId: string },
): Promise<Conversation> {
	const listing = await findListingById(db, input.listingId);
	if (!listing || !OPEN_TO_QUESTIONS.includes(listing.status)) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const seller = await findSellerById(db, listing.sellerId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	if (seller.userId === input.buyerId) {
		throw new UseCaseError(UseCaseErrorCode.OwnListingConversation);
	}
	return findOrCreateConversation(db, { listingId: listing.id, buyerId: input.buyerId, sellerId: seller.id });
}

export interface ConversationView extends ConversationSummary {
	readonly side: ConversationSide;
	readonly unread: boolean;
}

function isUnread(summary: ConversationSummary, side: ConversationSide): boolean {
	const readAt =
		side === ConversationSide.Buyer ? summary.conversation.buyerLastReadAt : summary.conversation.sellerLastReadAt;
	return summary.lastMessage !== null && (readAt === null || readAt < summary.conversation.lastMessageAt);
}

export async function viewConversations(db: Database, userId: string): Promise<ConversationView[]> {
	const seller = await findSellerByUserId(db, userId);
	const summaries = await listConversationsFor(db, { userId, sellerId: seller?.id ?? null });
	return summaries
		.filter((summary) => summary.lastMessage !== null)
		.map((summary) => {
			const side = summary.conversation.buyerId === userId ? ConversationSide.Buyer : ConversationSide.Seller;
			return { ...summary, side, unread: isUnread(summary, side) };
		});
}

export async function countUnread(db: Database, userId: string): Promise<number> {
	const seller = await findSellerByUserId(db, userId);
	return countUnreadConversations(db, { userId, sellerId: seller?.id ?? null });
}

export async function readConversation(
	db: Database,
	input: { readonly userId: string; readonly conversationId: string },
): Promise<{ conversation: Conversation; side: ConversationSide; messages: MessageView[] }> {
	const { conversation, side } = await participate(db, input.conversationId, input.userId);
	const messages = await listMessages(db, conversation.id, input.userId);
	await markConversationRead(db, conversation.id, side, new Date());
	return { conversation, side, messages: messages.map(viewMessage) };
}

async function screen(screener: MessageScreener | null, body: string): Promise<MessageVerdict> {
	if (screener === null) {
		return NOT_SCREENED;
	}
	try {
		return await screener.screen(body);
	} catch (error) {
		console.error(JSON.stringify({ message: "message_screening_failed", error: String(error) }));
		return NOT_SCREENED;
	}
}

export async function sendMessage(
	db: Database,
	notifier: UserNotifier,
	screener: MessageScreener | null,
	input: { readonly userId: string; readonly conversationId: string; readonly body: string },
): Promise<MessageView> {
	const { conversation, side, otherUserId } = await participate(db, input.conversationId, input.userId);
	const verdict = await screen(screener, input.body);
	const sent = await insertMessage(db, {
		conversationId: conversation.id,
		senderId: input.userId,
		body: input.body,
		flagCategories: verdict.concerns.length === 0 ? null : verdict.concerns.join(CONCERN_SEPARATOR),
		held: verdict.hold,
	});
	await markConversationRead(db, conversation.id, side, sent.createdAt);
	if (!verdict.hold) {
		await notifier.notify(otherUserId);
	}
	return viewMessage(sent);
}

export async function releaseHeldMessage(db: Database, notifier: UserNotifier, messageId: string): Promise<void> {
	const released = await releaseMessage(db, messageId, new Date());
	if (!released) {
		throw new UseCaseError(UseCaseErrorCode.MessageNotHeld);
	}
	const conversation = await findConversation(db, released.conversationId);
	const seller = conversation ? await findSellerById(db, conversation.sellerId) : undefined;
	if (conversation && seller) {
		await notifier.notify(released.senderId === conversation.buyerId ? seller.userId : conversation.buyerId);
	}
}

import { HeldPayoutReason, ListingStatus, ReportSource, ReportStatus, SubOrderStatus } from "@auctionhouse/domain";
import { and, asc, avg, count, desc, eq, gt, inArray, isNotNull, isNull, or, type SQL, sql } from "drizzle-orm";
import type { Database } from "../client";
import type { Listing } from "./listings";
import { payoutIsDue, repaymentIsDue } from "./orders";
import { hasActiveSuspension } from "./suspensions";
import { conversation, listing, listingRestriction, message, order, report, review, seller, subOrder, user } from "../schema";

export type Conversation = typeof conversation.$inferSelect;
export type Message = typeof message.$inferSelect;
export type Review = typeof review.$inferSelect;
export type Report = typeof report.$inferSelect;
export type ListingRestriction = typeof listingRestriction.$inferSelect;

export async function findOrCreateConversation(
	db: Database,
	input: { readonly listingId: string; readonly buyerId: string; readonly sellerId: string },
): Promise<Conversation> {
	await db
		.insert(conversation)
		.values(input)
		.onConflictDoNothing({ target: [conversation.listingId, conversation.buyerId] });
	const rows = await db
		.select()
		.from(conversation)
		.where(and(eq(conversation.listingId, input.listingId), eq(conversation.buyerId, input.buyerId)))
		.limit(1);
	const found = rows[0];
	if (!found) {
		throw new Error("conversation was not created");
	}
	return found;
}

export async function findConversation(db: Database, conversationId: string): Promise<Conversation | undefined> {
	const rows = await db.select().from(conversation).where(eq(conversation.id, conversationId)).limit(1);
	return rows[0];
}

export interface ConversationSummary {
	readonly conversation: Conversation;
	readonly listingTitle: string;
	readonly sellerName: string;
	readonly sellerUserId: string;
	readonly buyerName: string;
	readonly lastMessage: string | null;
}

export async function listConversationsFor(
	db: Database,
	participant: { readonly userId: string; readonly sellerId: string | null },
): Promise<ConversationSummary[]> {
	const lastMessage = sql<string | null>`(
		select ${message.body} from ${message}
		where ${message.conversationId} = ${conversation.id}
			and (${message.heldAt} is null or ${message.senderId} = ${participant.userId})
		order by ${message.createdAt} desc limit 1
	)`;
	return db
		.select({
			conversation,
			listingTitle: listing.title,
			sellerName: seller.displayName,
			sellerUserId: seller.userId,
			buyerName: user.name,
			lastMessage,
		})
		.from(conversation)
		.innerJoin(listing, eq(listing.id, conversation.listingId))
		.innerJoin(seller, eq(seller.id, conversation.sellerId))
		.innerJoin(user, eq(user.id, conversation.buyerId))
		.where(
			participant.sellerId === null
				? eq(conversation.buyerId, participant.userId)
				: or(eq(conversation.buyerId, participant.userId), eq(conversation.sellerId, participant.sellerId)),
		)
		.orderBy(desc(conversation.lastMessageAt));
}

export async function listMessages(db: Database, conversationId: string, viewerId: string): Promise<Message[]> {
	return db
		.select()
		.from(message)
		.where(and(eq(message.conversationId, conversationId), or(isNull(message.heldAt), eq(message.senderId, viewerId))))
		.orderBy(asc(message.createdAt));
}

export interface FlaggedMessage {
	readonly messageId: string;
	readonly body: string;
	readonly senderName: string;
	readonly listingId: string;
	readonly listingTitle: string;
	readonly categories: string | null;
	readonly held: boolean;
	readonly sentAt: Date;
}

export async function listFlaggedMessages(db: Database, limit: number): Promise<FlaggedMessage[]> {
	return db
		.select({
			messageId: message.id,
			body: message.body,
			senderName: user.name,
			listingId: listing.id,
			listingTitle: listing.title,
			categories: message.flagCategories,
			held: isNotNull(message.heldAt).mapWith(Boolean),
			sentAt: message.createdAt,
		})
		.from(message)
		.innerJoin(user, eq(user.id, message.senderId))
		.innerJoin(conversation, eq(conversation.id, message.conversationId))
		.innerJoin(listing, eq(listing.id, conversation.listingId))
		.where(isNotNull(message.flaggedAt))
		.orderBy(desc(message.flaggedAt))
		.limit(limit);
}

export interface NewMessage {
	readonly conversationId: string;
	readonly senderId: string;
	readonly body: string;
	readonly flagCategories: string | null;
	readonly held: boolean;
}

export async function insertMessage(db: Database, input: NewMessage): Promise<Message> {
	return db.transaction(async (tx) => {
		const now = new Date();
		const rows = await tx
			.insert(message)
			.values({
				conversationId: input.conversationId,
				senderId: input.senderId,
				body: input.body,
				flagCategories: input.flagCategories,
				flaggedAt: input.flagCategories === null ? null : now,
				heldAt: input.held ? now : null,
			})
			.returning();
		const created = rows[0];
		if (!created) {
			throw new Error("message insert returned no row");
		}
		if (!input.held) {
			await tx
				.update(conversation)
				.set({ lastMessageAt: created.createdAt })
				.where(eq(conversation.id, input.conversationId));
		}
		return created;
	});
}

export interface ReleasedMessage {
	readonly conversationId: string;
	readonly senderId: string;
}

export async function releaseMessage(db: Database, messageId: string, at: Date): Promise<ReleasedMessage | undefined> {
	return db.transaction(async (tx) => {
		const rows = await tx
			.update(message)
			.set({ heldAt: null })
			.where(and(eq(message.id, messageId), isNotNull(message.heldAt)))
			.returning({ conversationId: message.conversationId, senderId: message.senderId });
		const released = rows[0];
		if (released) {
			await tx.update(conversation).set({ lastMessageAt: at }).where(eq(conversation.id, released.conversationId));
		}
		return released;
	});
}

export interface AccountStrikes {
	readonly userId: string;
	readonly name: string;
	readonly email: string;
	readonly heldMessages: number;
	readonly removedListings: number;
}

async function selectAccountStrikes(
	db: Database,
	since: Date,
	matching: (strikes: SQL) => SQL | undefined,
): Promise<AccountStrikes[]> {
	const sinceIso = since.toISOString();
	const heldByUser = db
		.select({ userId: message.senderId, total: count().as("held_total") })
		.from(message)
		.where(gt(message.heldAt, sql`${sinceIso}::timestamptz`))
		.groupBy(message.senderId)
		.as("held_by_user");
	const removedByUser = db
		.select({ userId: seller.userId, total: sql<number>`count(distinct ${listingRestriction.listingId})::int`.as("removed_total") })
		.from(listingRestriction)
		.innerJoin(listing, eq(listing.id, listingRestriction.listingId))
		.innerJoin(seller, eq(seller.id, listing.sellerId))
		.where(
			and(
				isNull(listingRestriction.createdBy),
				gt(listingRestriction.createdAt, sql`${sinceIso}::timestamptz`),
				eq(listing.status, ListingStatus.Removed),
			),
		)
		.groupBy(seller.userId)
		.as("removed_by_user");
	const heldMessages = sql<number>`coalesce(${heldByUser.total}, 0)::int`;
	const removedListings = sql<number>`coalesce(${removedByUser.total}, 0)::int`;
	const strikes = sql`${heldMessages} + ${removedListings}`;
	return db
		.select({ userId: user.id, name: user.name, email: user.email, heldMessages, removedListings })
		.from(user)
		.leftJoin(heldByUser, eq(heldByUser.userId, user.id))
		.leftJoin(removedByUser, eq(removedByUser.userId, user.id))
		.where(matching(strikes))
		.orderBy(desc(strikes), asc(user.name));
}

export function listAccountsToReview(db: Database, since: Date, atLeast: number): Promise<AccountStrikes[]> {
	return selectAccountStrikes(db, since, (strikes) => or(sql`${strikes} >= ${atLeast}`, hasActiveSuspension(user.id)));
}

export async function findAccountStrikes(db: Database, since: Date, userId: string): Promise<AccountStrikes | undefined> {
	const rows = await selectAccountStrikes(db, since, () => eq(user.id, userId));
	return rows[0];
}

export async function markConversationRead(
	db: Database,
	conversationId: string,
	side: "buyer" | "seller",
	at: Date,
): Promise<void> {
	await db
		.update(conversation)
		.set(side === "buyer" ? { buyerLastReadAt: at } : { sellerLastReadAt: at })
		.where(eq(conversation.id, conversationId));
}

export async function countUnreadConversations(
	db: Database,
	participant: { readonly userId: string; readonly sellerId: string | null },
): Promise<number> {
	const asBuyer = and(
		eq(conversation.buyerId, participant.userId),
		or(isNull(conversation.buyerLastReadAt), gt(conversation.lastMessageAt, conversation.buyerLastReadAt)),
	);
	const asSeller =
		participant.sellerId === null
			? undefined
			: and(
					eq(conversation.sellerId, participant.sellerId),
					or(isNull(conversation.sellerLastReadAt), gt(conversation.lastMessageAt, conversation.sellerLastReadAt)),
				);
	const rows = await db
		.select({ total: count() })
		.from(conversation)
		.where(
			and(
				or(asBuyer, asSeller),
				sql`exists (select 1 from ${message} where ${message.conversationId} = ${conversation.id} and ${message.senderId} <> ${participant.userId} and ${message.heldAt} is null)`,
			),
		);
	return rows[0]?.total ?? 0;
}

const REVIEWABLE_STATUSES = [SubOrderStatus.Delivered, SubOrderStatus.PayingOut, SubOrderStatus.PaidOut];

export async function findReviewableSubOrder(
	db: Database,
	subOrderId: string,
	buyerId: string,
): Promise<{ sellerId: string } | undefined> {
	const rows = await db
		.select({ sellerId: subOrder.sellerId })
		.from(subOrder)
		.innerJoin(order, eq(order.id, subOrder.orderId))
		.where(
			and(eq(subOrder.id, subOrderId), eq(order.buyerId, buyerId), inArray(subOrder.status, REVIEWABLE_STATUSES)),
		)
		.limit(1);
	return rows[0];
}

export async function insertReview(
	db: Database,
	input: Pick<Review, "subOrderId" | "sellerId" | "buyerId" | "rating" | "body">,
): Promise<Review | undefined> {
	const rows = await db.insert(review).values(input).onConflictDoNothing({ target: review.subOrderId }).returning();
	return rows[0];
}

export interface PublicReview {
	readonly id: string;
	readonly rating: number;
	readonly body: string;
	readonly buyerName: string;
	readonly createdAt: Date;
}

export async function listReviewsForSeller(db: Database, sellerId: string, limit: number): Promise<PublicReview[]> {
	return db
		.select({ id: review.id, rating: review.rating, body: review.body, buyerName: user.name, createdAt: review.createdAt })
		.from(review)
		.innerJoin(user, eq(user.id, review.buyerId))
		.where(eq(review.sellerId, sellerId))
		.orderBy(desc(review.createdAt))
		.limit(limit);
}

export async function summariseReviews(
	db: Database,
	sellerId: string,
): Promise<{ count: number; average: number | null }> {
	const rows = await db
		.select({ total: count(), average: avg(review.rating).mapWith(Number) })
		.from(review)
		.where(eq(review.sellerId, sellerId));
	return { count: rows[0]?.total ?? 0, average: rows[0]?.average ?? null };
}

export async function listReviewedSubOrderIds(db: Database, buyerId: string, subOrderIds: readonly string[]): Promise<string[]> {
	if (subOrderIds.length === 0) {
		return [];
	}
	const rows = await db
		.select({ subOrderId: review.subOrderId })
		.from(review)
		.where(and(eq(review.buyerId, buyerId), inArray(review.subOrderId, [...subOrderIds])));
	return rows.map((row) => row.subOrderId);
}

export async function insertReport(
	db: Database,
	input: Pick<Report, "listingId" | "reporterId" | "source" | "reason" | "details">,
): Promise<Report | undefined> {
	const rows = await db
		.insert(report)
		.values({ ...input, status: ReportStatus.Open })
		.onConflictDoNothing()
		.returning();
	return rows[0];
}

export interface ReportSummary {
	readonly report: Report;
	readonly listingTitle: string;
	readonly listingStatus: ListingStatus;
	readonly sellerName: string;
}

export async function listReports(db: Database, status: ReportStatus, limit: number): Promise<ReportSummary[]> {
	return db
		.select({ report, listingTitle: listing.title, listingStatus: listing.status, sellerName: seller.displayName })
		.from(report)
		.innerJoin(listing, eq(listing.id, report.listingId))
		.innerJoin(seller, eq(seller.id, listing.sellerId))
		.where(eq(report.status, status))
		.orderBy(asc(report.createdAt))
		.limit(limit);
}

export async function listReportsForListing(db: Database, listingId: string): Promise<Report[]> {
	return db.select().from(report).where(eq(report.listingId, listingId)).orderBy(asc(report.createdAt));
}

export async function findReport(db: Database, reportId: string): Promise<Report | undefined> {
	const rows = await db.select().from(report).where(eq(report.id, reportId)).limit(1);
	return rows[0];
}

export async function resolveReport(
	db: Database,
	input: { readonly reportId: string; readonly status: ReportStatus; readonly note: string; readonly resolvedBy: string },
): Promise<boolean> {
	const rows = await db
		.update(report)
		.set({ status: input.status, resolutionNote: input.note, resolvedBy: input.resolvedBy, resolvedAt: new Date() })
		.where(and(eq(report.id, input.reportId), eq(report.status, ReportStatus.Open)))
		.returning({ id: report.id });
	return rows.length === 1;
}

export async function resolveOpenReportsForListing(
	db: Database,
	input: { readonly listingId: string; readonly note: string; readonly resolvedBy: string },
): Promise<void> {
	await db
		.update(report)
		.set({ status: ReportStatus.ActionTaken, resolutionNote: input.note, resolvedBy: input.resolvedBy, resolvedAt: new Date() })
		.where(and(eq(report.listingId, input.listingId), eq(report.status, ReportStatus.Open)));
}

export async function insertListingRestriction(
	db: Database,
	input: Pick<ListingRestriction, "listingId" | "reportId" | "statementOfReasons" | "createdBy">,
): Promise<void> {
	await db.insert(listingRestriction).values(input);
}

export async function listRestrictionsForListings(
	db: Database,
	listingIds: readonly string[],
): Promise<ListingRestriction[]> {
	if (listingIds.length === 0) {
		return [];
	}
	return db
		.select()
		.from(listingRestriction)
		.where(inArray(listingRestriction.listingId, [...listingIds]))
		.orderBy(desc(listingRestriction.createdAt));
}

export async function restoreListing(db: Database, listingId: string): Promise<Listing | undefined> {
	const sellerUserId = sql`(select ${seller.userId} from ${seller} where ${seller.id} = ${listing.sellerId})`;
	const restoredStatus = sql<ListingStatus>`case when ${hasActiveSuspension(sellerUserId)} then ${ListingStatus.Suspended} else ${ListingStatus.Active} end`;
	const rows = await db
		.update(listing)
		.set({ status: restoredStatus })
		.where(and(eq(listing.id, listingId), eq(listing.status, ListingStatus.Removed)))
		.returning();
	return rows[0];
}

export async function dismissOpenReportsForListing(
	db: Database,
	input: { readonly listingId: string; readonly note: string; readonly resolvedBy: string },
): Promise<void> {
	await db
		.update(report)
		.set({ status: ReportStatus.Dismissed, resolutionNote: input.note, resolvedBy: input.resolvedBy, resolvedAt: new Date() })
		.where(and(eq(report.listingId, input.listingId), eq(report.status, ReportStatus.Open)));
}

export async function wasClearedByStaff(db: Database, listingId: string): Promise<boolean> {
	const rows = await db
		.select({ id: report.id })
		.from(report)
		.where(
			and(
				eq(report.listingId, listingId),
				eq(report.status, ReportStatus.Dismissed),
				eq(report.source, ReportSource.Automated),
				isNotNull(report.resolvedBy),
			),
		)
		.limit(1);
	return rows.length === 1;
}

const REMOVABLE_STATUSES = [ListingStatus.Active, ListingStatus.Draft, ListingStatus.Suspended];

export async function removeListing(db: Database, listingId: string): Promise<boolean> {
	const rows = await db
		.update(listing)
		.set({ status: ListingStatus.Removed })
		.where(and(eq(listing.id, listingId), inArray(listing.status, REMOVABLE_STATUSES)))
		.returning({ id: listing.id });
	return rows.length === 1;
}

export interface HeldSubOrder {
	readonly subOrderId: string;
	readonly orderId: string;
	readonly sellerName: string;
	readonly buyerName: string;
	readonly amountMinorUnits: number;
	readonly currency: string;
	readonly reason: HeldPayoutReason;
	readonly problemDescription: string | null;
	readonly problemReportedAt: Date | null;
	readonly deliveredAt: Date | null;
}

export async function listHeldSubOrders(db: Database, deliveredBefore: Date): Promise<HeldSubOrder[]> {
	const problemReported = eq(subOrder.status, SubOrderStatus.ProblemReported);
	const reason = sql<HeldPayoutReason>`case when ${problemReported} then ${HeldPayoutReason.ProblemReported} else ${HeldPayoutReason.SellerSuspended} end`;
	return db
		.select({
			subOrderId: subOrder.id,
			orderId: subOrder.orderId,
			sellerName: seller.displayName,
			buyerName: user.name,
			amountMinorUnits: sql<number>`${subOrder.itemsMinorUnits} + ${subOrder.shippingMinorUnits}`,
			currency: order.currency,
			reason,
			problemDescription: subOrder.problemDescription,
			problemReportedAt: subOrder.problemReportedAt,
			deliveredAt: subOrder.deliveredAt,
		})
		.from(subOrder)
		.innerJoin(order, eq(order.id, subOrder.orderId))
		.innerJoin(seller, eq(seller.id, subOrder.sellerId))
		.innerJoin(user, eq(user.id, order.buyerId))
		.where(
			or(
				problemReported,
				and(or(payoutIsDue(deliveredBefore), repaymentIsDue()), hasActiveSuspension(seller.userId)),
			),
		)
		.orderBy(asc(sql`coalesce(${subOrder.problemReportedAt}, ${subOrder.deliveredAt})`));
}

export interface ListingNotice {
	readonly listingId: string;
	readonly listingTitle: string;
	readonly sellerName: string;
	readonly sellerEmail: string;
	readonly statementOfReasons: string | null;
}

export async function findListingNotice(db: Database, listingId: string): Promise<ListingNotice | undefined> {
	const latestStatement = sql<string | null>`(
		select ${listingRestriction.statementOfReasons} from ${listingRestriction}
		where ${listingRestriction.listingId} = ${listing.id}
		order by ${listingRestriction.createdAt} desc limit 1
	)`;
	const rows = await db
		.select({
			listingId: listing.id,
			listingTitle: listing.title,
			sellerName: seller.displayName,
			sellerEmail: user.email,
			statementOfReasons: latestStatement,
		})
		.from(listing)
		.innerJoin(seller, eq(seller.id, listing.sellerId))
		.innerJoin(user, eq(user.id, seller.userId))
		.where(eq(listing.id, listingId))
		.limit(1);
	return rows[0];
}

export interface MessageNotice {
	readonly conversationId: string;
	readonly senderName: string;
	readonly senderEmail: string;
	readonly listingTitle: string;
	readonly flagCategories: string | null;
}

export async function findMessageNotice(db: Database, messageId: string): Promise<MessageNotice | undefined> {
	const rows = await db
		.select({
			conversationId: message.conversationId,
			senderName: user.name,
			senderEmail: user.email,
			listingTitle: listing.title,
			flagCategories: message.flagCategories,
		})
		.from(message)
		.innerJoin(user, eq(user.id, message.senderId))
		.innerJoin(conversation, eq(conversation.id, message.conversationId))
		.innerJoin(listing, eq(listing.id, conversation.listingId))
		.where(eq(message.id, messageId))
		.limit(1);
	return rows[0];
}

import { ReportReason, ReportSource, ReportStatus } from "@auctionhouse/domain";
import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { oneOf } from "./checks";
import { listing, seller, subOrder } from "./marketplace";

const id = () =>
	text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const conversation = pgTable(
	"conversation",
	{
		id: id(),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "restrict" }),
		buyerId: text("buyer_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		sellerId: text("seller_id")
			.notNull()
			.references(() => seller.id, { onDelete: "restrict" }),
		buyerLastReadAt: timestamp("buyer_last_read_at", { withTimezone: true }),
		sellerLastReadAt: timestamp("seller_last_read_at", { withTimezone: true }),
		lastMessageAt: timestamp("last_message_at", { withTimezone: true }).defaultNow().notNull(),
		createdAt: createdAt(),
	},
	(table) => [
		uniqueIndex("conversation_listing_buyer_idx").on(table.listingId, table.buyerId),
		index("conversation_buyer_idx").on(table.buyerId, table.lastMessageAt),
		index("conversation_seller_idx").on(table.sellerId, table.lastMessageAt),
	],
);

export const message = pgTable(
	"message",
	{
		id: id(),
		conversationId: text("conversation_id")
			.notNull()
			.references(() => conversation.id, { onDelete: "cascade" }),
		senderId: text("sender_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		body: text("body").notNull(),
		flaggedAt: timestamp("flagged_at", { withTimezone: true }),
		flagCategories: text("flag_categories"),
		heldAt: timestamp("held_at", { withTimezone: true }),
		createdAt: createdAt(),
	},
	(table) => [
		index("message_conversation_idx").on(table.conversationId, table.createdAt),
		index("message_flagged_idx").on(table.flaggedAt).where(sql`${table.flaggedAt} is not null`),
	],
);

export const review = pgTable(
	"review",
	{
		id: id(),
		subOrderId: text("sub_order_id")
			.notNull()
			.unique()
			.references(() => subOrder.id, { onDelete: "restrict" }),
		sellerId: text("seller_id")
			.notNull()
			.references(() => seller.id, { onDelete: "restrict" }),
		buyerId: text("buyer_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		rating: integer("rating").notNull(),
		body: text("body").notNull(),
		createdAt: createdAt(),
	},
	(table) => [
		index("review_seller_idx").on(table.sellerId, table.createdAt),
		check("review_rating_valid", sql`${table.rating} between 1 and 5`),
	],
);

export const report = pgTable(
	"report",
	{
		id: id(),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "restrict" }),
		reporterId: text("reporter_id").references(() => user.id, { onDelete: "restrict" }),
		source: text("source").$type<ReportSource>().notNull(),
		reason: text("reason").$type<ReportReason>().notNull(),
		details: text("details").notNull(),
		status: text("status").$type<ReportStatus>().notNull(),
		resolutionNote: text("resolution_note"),
		resolvedBy: text("resolved_by").references(() => user.id, { onDelete: "restrict" }),
		resolvedAt: timestamp("resolved_at", { withTimezone: true }),
		createdAt: createdAt(),
	},
	(table) => [
		index("report_status_idx").on(table.status, table.createdAt),
		uniqueIndex("report_open_per_reporter_idx")
			.on(table.listingId, table.reporterId)
			.where(sql`${table.status} = 'open' and ${table.reporterId} is not null`),
		check("report_source_valid", oneOf("source", ReportSource)),
		check("report_reason_valid", oneOf("reason", ReportReason)),
		check("report_status_valid", oneOf("status", ReportStatus)),
	],
);

export const listingRestriction = pgTable(
	"listing_restriction",
	{
		id: id(),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "restrict" }),
		reportId: text("report_id").references(() => report.id, { onDelete: "restrict" }),
		statementOfReasons: text("statement_of_reasons").notNull(),
		createdBy: text("created_by").references(() => user.id, { onDelete: "restrict" }),
		createdAt: createdAt(),
	},
	(table) => [index("listing_restriction_listing_idx").on(table.listingId)],
);

export const accountSuspension = pgTable(
	"account_suspension",
	{
		id: id(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		statementOfReasons: text("statement_of_reasons").notNull(),
		suspendedBy: text("suspended_by")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		createdAt: createdAt(),
		liftedBy: text("lifted_by").references(() => user.id, { onDelete: "restrict" }),
		liftNote: text("lift_note"),
		liftedAt: timestamp("lifted_at", { withTimezone: true }),
	},
	(table) => [
		uniqueIndex("account_suspension_active_idx").on(table.userId).where(sql`${table.liftedAt} is null`),
		index("account_suspension_user_idx").on(table.userId, table.createdAt),
		check(
			"account_suspension_lift_recorded",
			sql`(${table.liftedAt} is null) = (${table.liftedBy} is null) and (${table.liftedAt} is null) = (${table.liftNote} is null)`,
		),
	],
);

import {
	Currency,
	DeliverySource,
	DisputeStatus,
	LedgerEntryType,
	ListingCondition,
	ListingStatus,
	OrderStatus,
	Region,
	SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import type { AttributeValues, Drift } from "@auctionhouse/domain";
import { sql } from "drizzle-orm";
import {
	boolean,
	check,
	foreignKey,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { category, conditionGrade, vertical } from "./catalogue";
import { oneOf } from "./checks";

const id = () =>
	text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
	timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull();

export const seller = pgTable(
	"seller",
	{
		id: id(),
		userId: text("user_id")
			.notNull()
			.unique()
			.references(() => user.id, { onDelete: "restrict" }),
		displayName: text("display_name").notNull(),
		region: text("region").$type<Region>().notNull(),
		traderStatus: text("trader_status").$type<TraderStatus>().notNull(),
		stripeAccountId: text("stripe_account_id").unique(),
		transfersActive: boolean("transfers_active").default(false).notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		check("seller_region_valid", oneOf("region", Region)),
		check("seller_trader_status_valid", oneOf("trader_status", TraderStatus)),
	],
);

export const shippingProfile = pgTable(
	"shipping_profile",
	{
		id: id(),
		sellerId: text("seller_id")
			.notNull()
			.references(() => seller.id, { onDelete: "restrict" }),
		name: text("name").notNull(),
		priceMinorUnits: integer("price_minor_units").notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		uniqueIndex("shipping_profile_seller_name_idx").on(table.sellerId, table.name),
		check("shipping_profile_price_not_negative", sql`${table.priceMinorUnits} >= 0`),
	],
);

export const listing = pgTable(
	"listing",
	{
		id: id(),
		sellerId: text("seller_id")
			.notNull()
			.references(() => seller.id, { onDelete: "restrict" }),
		title: text("title").notNull(),
		description: text("description").notNull(),
		verticalId: text("vertical_id")
			.notNull()
			.references(() => vertical.id, { onDelete: "restrict" }),
		categoryId: text("category_id")
			.notNull()
			.references(() => category.id, { onDelete: "restrict" }),
		condition: text("condition").$type<ListingCondition>().notNull(),
		conditionGrade: text("condition_grade").notNull(),
		attributes: jsonb("attributes").$type<AttributeValues>().default({}).notNull(),
		declarationAcceptedAt: timestamp("declaration_accepted_at", { withTimezone: true }),
		status: text("status").$type<ListingStatus>().notNull(),
		currency: text("currency").$type<Currency>().notNull(),
		priceMinorUnits: integer("price_minor_units").notNull(),
		shippingMinorUnits: integer("shipping_minor_units").notNull(),
		shippingProfileId: text("shipping_profile_id").references(() => shippingProfile.id, { onDelete: "set null" }),
		quantity: integer("quantity").notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		foreignKey({
			name: "listing_condition_grade_fk",
			columns: [table.verticalId, table.conditionGrade],
			foreignColumns: [conditionGrade.verticalId, conditionGrade.id],
		}).onDelete("restrict"),
		index("listing_seller_idx").on(table.sellerId),
		index("listing_shipping_profile_idx").on(table.shippingProfileId),
		index("listing_status_created_idx").on(table.status, table.createdAt),
		index("listing_vertical_status_idx").on(table.verticalId, table.status),
		index("listing_category_idx").on(table.categoryId.op("text_pattern_ops")),
		index("listing_attributes_idx").using("gin", table.attributes),
		index("listing_search_idx").using(
			"gin",
			sql`to_tsvector('english', ${table.title} || ' ' || ${table.description})`,
		),
		index("listing_title_trgm_idx").using("gin", table.title.op("gin_trgm_ops")),
		check("listing_condition_valid", oneOf("condition", ListingCondition)),
		check("listing_status_valid", oneOf("status", ListingStatus)),
		check("listing_currency_valid", oneOf("currency", Currency)),
		check("listing_price_positive", sql`${table.priceMinorUnits} > 0`),
		check("listing_shipping_not_negative", sql`${table.shippingMinorUnits} >= 0`),
		check("listing_quantity_not_negative", sql`${table.quantity} >= 0`),
	],
);

export const listingImage = pgTable(
	"listing_image",
	{
		id: id(),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "cascade" }),
		storageKey: text("storage_key").notNull(),
		position: integer("position").notNull(),
		width: integer("width"),
		height: integer("height"),
		createdAt: createdAt(),
	},
	(table) => [uniqueIndex("listing_image_position_idx").on(table.listingId, table.position)],
);

export const order = pgTable(
	"order",
	{
		id: id(),
		buyerId: text("buyer_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		status: text("status").$type<OrderStatus>().notNull(),
		currency: text("currency").$type<Currency>().notNull(),
		totalMinorUnits: integer("total_minor_units").notNull(),
		attempt: integer("attempt").default(1).notNull(),
		stripeCheckoutSessionId: text("stripe_checkout_session_id").unique(),
		stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
		stripeChargeId: text("stripe_charge_id").unique(),
		paidAt: timestamp("paid_at", { withTimezone: true }),
		disputeStatus: text("dispute_status").$type<DisputeStatus>(),
		stripeDisputeId: text("stripe_dispute_id").unique(),
		fullyRefundedAt: timestamp("fully_refunded_at", { withTimezone: true }),
		shippingName: text("shipping_name"),
		shippingLine1: text("shipping_line1"),
		shippingLine2: text("shipping_line2"),
		shippingCity: text("shipping_city"),
		shippingState: text("shipping_state"),
		shippingPostalCode: text("shipping_postal_code"),
		shippingCountry: text("shipping_country"),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		index("order_buyer_idx").on(table.buyerId),
		index("order_tax_exposure_idx").on(table.shippingCountry, table.shippingState, table.paidAt),
		check("order_status_valid", oneOf("status", OrderStatus)),
		check("order_currency_valid", oneOf("currency", Currency)),
		check(
			"order_dispute_status_valid",
			sql`${table.disputeStatus} is null or ${oneOf("dispute_status", DisputeStatus)}`,
		),
		check("order_total_positive", sql`${table.totalMinorUnits} > 0`),
	],
);

export const subOrder = pgTable(
	"sub_order",
	{
		id: id(),
		orderId: text("order_id")
			.notNull()
			.references(() => order.id, { onDelete: "restrict" }),
		sellerId: text("seller_id")
			.notNull()
			.references(() => seller.id, { onDelete: "restrict" }),
		status: text("status").$type<SubOrderStatus>().notNull(),
		itemsMinorUnits: integer("items_minor_units").notNull(),
		shippingMinorUnits: integer("shipping_minor_units").notNull(),
		commissionMinorUnits: integer("commission_minor_units").notNull(),
		sellerTransferMinorUnits: integer("seller_transfer_minor_units").notNull(),
		stripeTransferId: text("stripe_transfer_id").unique(),
		trackingNumber: text("tracking_number"),
		carrierTrackerId: text("carrier_tracker_id").unique(),
		shippedAt: timestamp("shipped_at", { withTimezone: true }),
		deliveredAt: timestamp("delivered_at", { withTimezone: true }),
		deliverySource: text("delivery_source").$type<DeliverySource>(),
		problemReportedAt: timestamp("problem_reported_at", { withTimezone: true }),
		problemDescription: text("problem_description"),
		paidOutAt: timestamp("paid_out_at", { withTimezone: true }),
		payoutReversedAt: timestamp("payout_reversed_at", { withTimezone: true }),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		uniqueIndex("sub_order_order_seller_idx").on(table.orderId, table.sellerId),
		index("sub_order_seller_idx").on(table.sellerId),
		check("sub_order_status_valid", oneOf("status", SubOrderStatus)),
		check(
			"sub_order_delivery_source_valid",
			sql`${table.deliverySource} is null or ${oneOf("delivery_source", DeliverySource)}`,
		),
		check(
			"sub_order_split_exact",
			sql`${table.commissionMinorUnits} + ${table.sellerTransferMinorUnits} = ${table.itemsMinorUnits} + ${table.shippingMinorUnits}`,
		),
		check("sub_order_amounts_not_negative", sql`${table.commissionMinorUnits} >= 0 and ${table.sellerTransferMinorUnits} >= 0`),
	],
);

export const orderLine = pgTable(
	"order_line",
	{
		id: id(),
		subOrderId: text("sub_order_id")
			.notNull()
			.references(() => subOrder.id, { onDelete: "restrict" }),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "restrict" }),
		holdId: text("hold_id").notNull().unique(),
		titleSnapshot: text("title_snapshot").notNull(),
		quantity: integer("quantity").notNull(),
		unitPriceMinorUnits: integer("unit_price_minor_units").notNull(),
		createdAt: createdAt(),
	},
	(table) => [
		index("order_line_sub_order_idx").on(table.subOrderId),
		check("order_line_quantity_positive", sql`${table.quantity} > 0`),
	],
);

export const ledgerEntry = pgTable(
	"ledger_entry",
	{
		id: id(),
		orderId: text("order_id")
			.notNull()
			.references(() => order.id, { onDelete: "restrict" }),
		subOrderId: text("sub_order_id").references(() => subOrder.id, { onDelete: "restrict" }),
		type: text("type").$type<LedgerEntryType>().notNull(),
		currency: text("currency").$type<Currency>().notNull(),
		amountMinorUnits: integer("amount_minor_units").notNull(),
		stripeObjectId: text("stripe_object_id"),
		createdAt: createdAt(),
	},
	(table) => [
		index("ledger_entry_order_idx").on(table.orderId),
		uniqueIndex("ledger_entry_stripe_object_idx").on(table.type, table.stripeObjectId),
		check("ledger_entry_type_valid", oneOf("type", LedgerEntryType)),
	],
);

export const stripeEvent = pgTable("stripe_event", {
	id: text("id").primaryKey(),
	type: text("type").notNull(),
	receivedAt: timestamp("received_at", { withTimezone: true }).defaultNow().notNull(),
	processedAt: timestamp("processed_at", { withTimezone: true }),
});

export const reconciliationRun = pgTable("reconciliation_run", {
	id: id(),
	windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
	windowEnd: timestamp("window_end", { withTimezone: true }).notNull(),
	transactionCount: integer("transaction_count").notNull(),
	driftCount: integer("drift_count").notNull(),
	drift: jsonb("drift").$type<readonly Drift[]>().notNull(),
	feesMinorUnits: integer("fees_minor_units").notNull(),
	unattributedFeesMinorUnits: integer("unattributed_fees_minor_units").notNull(),
	createdAt: createdAt(),
});

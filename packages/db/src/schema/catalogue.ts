import { AttributeType, Currency, FunnelEvent, ListingCondition, Region } from "@auctionhouse/domain";
import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	boolean,
	check,
	date,
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";
import { oneOf } from "./checks";

export const vertical = pgTable("vertical", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	description: text("description").notNull(),
	declaration: text("declaration"),
	minPhotos: integer("min_photos").default(0).notNull(),
	position: integer("position").notNull(),
	enabled: boolean("enabled").default(true).notNull(),
});

export const category = pgTable(
	"category",
	{
		id: text("id").primaryKey(),
		verticalId: text("vertical_id")
			.notNull()
			.references(() => vertical.id, { onDelete: "restrict" }),
		parentId: text("parent_id").references((): AnyPgColumn => category.id, { onDelete: "restrict" }),
		name: text("name").notNull(),
		position: integer("position").notNull(),
	},
	(table) => [index("category_vertical_idx").on(table.verticalId)],
);

export const conditionGrade = pgTable(
	"condition_grade",
	{
		verticalId: text("vertical_id")
			.notNull()
			.references(() => vertical.id, { onDelete: "restrict" }),
		id: text("id").notNull(),
		label: text("label").notNull(),
		description: text("description").notNull(),
		condition: text("condition").$type<ListingCondition>().notNull(),
		position: integer("position").notNull(),
	},
	(table) => [
		primaryKey({ columns: [table.verticalId, table.id] }),
		check("condition_grade_condition_valid", oneOf("condition", ListingCondition)),
	],
);

export const attributeDefinition = pgTable(
	"attribute_definition",
	{
		id: text("id").primaryKey(),
		verticalId: text("vertical_id")
			.notNull()
			.references(() => vertical.id, { onDelete: "restrict" }),
		categoryId: text("category_id").references(() => category.id, { onDelete: "restrict" }),
		key: text("key").notNull(),
		label: text("label").notNull(),
		type: text("type").$type<AttributeType>().notNull(),
		required: boolean("required").default(false).notNull(),
		facetable: boolean("facetable").default(false).notNull(),
		options: jsonb("options").$type<string[]>(),
		unit: text("unit"),
		min: integer("min"),
		max: integer("max"),
		position: integer("position").notNull(),
	},
	(table) => [
		uniqueIndex("attribute_definition_scope_key_idx").on(
			table.verticalId,
			sql`coalesce(${table.categoryId}, '')`,
			table.key,
		),
		check("attribute_definition_type_valid", oneOf("type", AttributeType)),
		check(
			"attribute_definition_choice_has_options",
			sql`${table.type} <> 'choice' or jsonb_array_length(${table.options}) > 0`,
		),
	],
);

export const feeRule = pgTable(
	"fee_rule",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		region: text("region").$type<Region>(),
		verticalId: text("vertical_id").references(() => vertical.id, { onDelete: "restrict" }),
		rateBasisPoints: integer("rate_basis_points").notNull(),
		minimumMinorUnits: integer("minimum_minor_units").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		uniqueIndex("fee_rule_scope_idx").on(sql`coalesce(${table.region}, '')`, sql`coalesce(${table.verticalId}, '')`),
		check("fee_rule_region_valid", sql`${table.region} is null or ${oneOf("region", Region)}`),
		check("fee_rule_rate_valid", sql`${table.rateBasisPoints} between 0 and 10000`),
		check("fee_rule_minimum_not_negative", sql`${table.minimumMinorUnits} >= 0`),
	],
);

export const taxThreshold = pgTable(
	"tax_threshold",
	{
		id: text("id").primaryKey(),
		country: text("country").notNull(),
		state: text("state"),
		salesMinorUnits: integer("sales_minor_units"),
		transactionCount: integer("transaction_count"),
	},
	(table) => [
		uniqueIndex("tax_threshold_jurisdiction_idx").on(table.country, sql`coalesce(${table.state}, '')`),
		check(
			"tax_threshold_has_a_limit",
			sql`${table.salesMinorUnits} is not null or ${table.transactionCount} is not null`,
		),
	],
);

export const funnelDaily = pgTable(
	"funnel_daily",
	{
		day: date("day").notNull(),
		event: text("event").$type<FunnelEvent>().notNull(),
		verticalId: text("vertical_id").default("").notNull(),
		count: integer("count").default(0).notNull(),
	},
	(table) => [
		primaryKey({ columns: [table.day, table.event, table.verticalId] }),
		check("funnel_daily_event_valid", oneOf("event", FunnelEvent)),
	],
);

export const regionConfig = pgTable(
	"region_config",
	{
		region: text("region").$type<Region>().primaryKey(),
		enabled: boolean("enabled").default(false).notNull(),
		currency: text("currency").$type<Currency>().notNull(),
		sellerCountry: text("seller_country").notNull(),
		shipToCountries: jsonb("ship_to_countries").$type<string[]>().notNull(),
	},
	(table) => [
		check("region_config_region_valid", oneOf("region", Region)),
		check("region_config_currency_valid", oneOf("currency", Currency)),
	],
);

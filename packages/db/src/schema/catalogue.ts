import { AttributeType, ListingCondition } from "@auctionhouse/domain";
import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	boolean,
	check,
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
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

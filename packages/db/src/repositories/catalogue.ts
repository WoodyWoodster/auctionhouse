import { asc, eq } from "drizzle-orm";
import type { Database } from "../client";
import type { Region } from "@auctionhouse/domain";
import { attributeDefinition, category, conditionGrade, feeRule, regionConfig, vertical } from "../schema";

export type Vertical = typeof vertical.$inferSelect;
export type Category = typeof category.$inferSelect;
export type ConditionGrade = typeof conditionGrade.$inferSelect;
export type AttributeDefinitionRow = typeof attributeDefinition.$inferSelect;

export interface Catalogue {
	readonly verticals: readonly Vertical[];
	readonly categories: readonly Category[];
	readonly conditionGrades: readonly ConditionGrade[];
	readonly attributes: readonly AttributeDefinitionRow[];
}

export async function loadCatalogue(db: Database): Promise<Catalogue> {
	const [verticals, categories, conditionGrades, attributes] = await Promise.all([
		db.select().from(vertical).where(eq(vertical.enabled, true)).orderBy(asc(vertical.position)),
		db.select().from(category).orderBy(asc(category.position), asc(category.name)),
		db.select().from(conditionGrade).orderBy(asc(conditionGrade.position)),
		db.select().from(attributeDefinition).orderBy(asc(attributeDefinition.position)),
	]);
	const enabled = new Set(verticals.map((row) => row.id));
	return {
		verticals,
		categories: categories.filter((row) => enabled.has(row.verticalId)),
		conditionGrades: conditionGrades.filter((row) => enabled.has(row.verticalId)),
		attributes: attributes.filter((row) => enabled.has(row.verticalId)),
	};
}

export async function findVerticalById(db: Database, verticalId: string): Promise<Vertical | undefined> {
	const rows = await db.select().from(vertical).where(eq(vertical.id, verticalId)).limit(1);
	return rows[0];
}

export type FeeRuleRow = typeof feeRule.$inferSelect;

export async function listFeeRules(db: Database): Promise<FeeRuleRow[]> {
	return db.select().from(feeRule);
}

export type RegionConfig = typeof regionConfig.$inferSelect;

export async function listRegionConfigs(db: Database): Promise<RegionConfig[]> {
	return db.select().from(regionConfig);
}

export async function findRegionConfig(db: Database, region: Region): Promise<RegionConfig | undefined> {
	const rows = await db.select().from(regionConfig).where(eq(regionConfig.region, region)).limit(1);
	return rows[0];
}

export async function setRegionEnabled(db: Database, region: Region, enabled: boolean): Promise<void> {
	await db.update(regionConfig).set({ enabled }).where(eq(regionConfig.region, region));
}

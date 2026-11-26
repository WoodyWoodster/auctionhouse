import {
	type AttributeValue,
	type AttributeValues,
	type Currency,
	type ListingCondition,
	ListingStatus,
} from "@auctionhouse/domain";
import { and, asc, count, desc, eq, gte, inArray, isNull, like, lte, or, type SQL, sql } from "drizzle-orm";
import type { Database } from "../client";
import { listing, listingImage } from "../schema";

export type Listing = typeof listing.$inferSelect;

export interface NewListing {
	readonly sellerId: string;
	readonly title: string;
	readonly description: string;
	readonly verticalId: string;
	readonly categoryId: string;
	readonly condition: ListingCondition;
	readonly conditionGrade: string;
	readonly attributes: AttributeValues;
	readonly declarationAcceptedAt: Date | null;
	readonly currency: Currency;
	readonly priceMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly shippingProfileId: string | null;
	readonly quantity: number;
}

export async function insertDraftListing(db: Database, input: NewListing): Promise<Listing> {
	const rows = await db
		.insert(listing)
		.values({ ...input, status: ListingStatus.Draft })
		.returning();
	const row = rows[0];
	if (!row) {
		throw new Error("listing insert returned no row");
	}
	return row;
}

export async function findListingById(db: Database, listingId: string): Promise<Listing | undefined> {
	const rows = await db.select().from(listing).where(eq(listing.id, listingId)).limit(1);
	return rows[0];
}

export const ListingSort = {
	Newest: "newest",
	PriceLowToHigh: "price_asc",
	PriceHighToLow: "price_desc",
	Relevance: "relevance",
} as const;
export type ListingSort = (typeof ListingSort)[keyof typeof ListingSort];

export interface ListingFilters {
	readonly verticalId?: string;
	readonly categoryId?: string;
	readonly sellerId?: string;
	readonly query?: string;
	readonly conditionGrades?: readonly string[];
	readonly attributes?: Readonly<Record<string, readonly AttributeValue[]>>;
	readonly minPriceMinorUnits?: number;
	readonly maxPriceMinorUnits?: number;
}

export interface ListingPage {
	readonly sort: ListingSort;
	readonly limit: number;
	readonly offset: number;
}

export interface FacetCount {
	readonly key: string;
	readonly value: string;
	readonly count: number;
}

const SEARCH_LANGUAGE = "english";
const searchDocument = sql`to_tsvector(${sql.raw(`'${SEARCH_LANGUAGE}'`)}, ${listing.title} || ' ' || ${listing.description})`;

function searchQuery(query: string): SQL {
	return sql`websearch_to_tsquery(${sql.raw(`'${SEARCH_LANGUAGE}'`)}, ${query})`;
}

function attributeCondition(key: string, values: readonly AttributeValue[]): SQL | undefined {
	return or(...values.map((value) => sql`${listing.attributes} @> ${JSON.stringify({ [key]: value })}::jsonb`));
}

function filterConditions(filters: ListingFilters, withoutAttribute?: string): SQL[] {
	const conditions: SQL[] = [eq(listing.status, ListingStatus.Active)];
	if (filters.verticalId) {
		conditions.push(eq(listing.verticalId, filters.verticalId));
	}
	if (filters.categoryId) {
		const within = or(eq(listing.categoryId, filters.categoryId), like(listing.categoryId, `${filters.categoryId}/%`));
		if (within) {
			conditions.push(within);
		}
	}
	if (filters.sellerId) {
		conditions.push(eq(listing.sellerId, filters.sellerId));
	}
	if (filters.query) {
		conditions.push(
			sql`(${searchDocument} @@ ${searchQuery(filters.query)} or ${filters.query} <% ${listing.title})`,
		);
	}
	if (filters.conditionGrades && filters.conditionGrades.length > 0) {
		conditions.push(inArray(listing.conditionGrade, [...filters.conditionGrades]));
	}
	if (filters.minPriceMinorUnits !== undefined) {
		conditions.push(gte(listing.priceMinorUnits, filters.minPriceMinorUnits));
	}
	if (filters.maxPriceMinorUnits !== undefined) {
		conditions.push(lte(listing.priceMinorUnits, filters.maxPriceMinorUnits));
	}
	for (const [key, values] of Object.entries(filters.attributes ?? {})) {
		const condition = key === withoutAttribute ? undefined : attributeCondition(key, values);
		if (condition) {
			conditions.push(condition);
		}
	}
	return conditions;
}

function ordering(filters: ListingFilters, sort: ListingSort): SQL[] {
	switch (sort) {
		case ListingSort.PriceLowToHigh:
			return [asc(listing.priceMinorUnits), desc(listing.createdAt)];
		case ListingSort.PriceHighToLow:
			return [desc(listing.priceMinorUnits), desc(listing.createdAt)];
		case ListingSort.Relevance:
			return filters.query
				? [
						sql`(ts_rank(${searchDocument}, ${searchQuery(filters.query)}) + word_similarity(${filters.query}, ${listing.title})) desc`,
						desc(listing.createdAt),
					]
				: [desc(listing.createdAt)];
		case ListingSort.Newest:
			return [desc(listing.createdAt)];
	}
}

export async function searchListings(db: Database, filters: ListingFilters, page: ListingPage): Promise<Listing[]> {
	return db
		.select()
		.from(listing)
		.where(and(...filterConditions(filters)))
		.orderBy(...ordering(filters, page.sort))
		.limit(page.limit)
		.offset(page.offset);
}

export async function countListings(db: Database, filters: ListingFilters): Promise<number> {
	const rows = await db
		.select({ total: count() })
		.from(listing)
		.where(and(...filterConditions(filters)));
	return rows[0]?.total ?? 0;
}

async function attributeCounts(db: Database, filters: ListingFilters, onlyKey?: string): Promise<FacetCount[]> {
	const entries = sql`jsonb_each_text(${listing.attributes}) as entry`;
	const key = sql<string>`entry.key`;
	const value = sql<string>`entry.value`;
	return db
		.select({ key, value, count: count() })
		.from(listing)
		.innerJoinLateral(entries, sql`true`)
		.where(and(...filterConditions(filters, onlyKey), onlyKey === undefined ? undefined : sql`entry.key = ${onlyKey}`))
		.groupBy(key, value);
}

export async function countListingAttributes(db: Database, filters: ListingFilters): Promise<FacetCount[]> {
	const filtered = Object.keys(filters.attributes ?? {});
	const [shared, ...own] = await Promise.all([
		attributeCounts(db, filters),
		...filtered.map((key) => attributeCounts(db, filters, key)),
	]);
	return [...(shared ?? []).filter((row) => !filtered.includes(row.key)), ...own.flat()];
}

export async function countListingImages(db: Database, listingId: string): Promise<number> {
	const rows = await db.select({ total: count() }).from(listingImage).where(eq(listingImage.listingId, listingId));
	return rows[0]?.total ?? 0;
}

export async function setListingStatus(
	db: Database,
	listingId: string,
	from: ListingStatus,
	to: ListingStatus,
): Promise<boolean> {
	const rows = await db
		.update(listing)
		.set({ status: to })
		.where(and(eq(listing.id, listingId), eq(listing.status, from)))
		.returning({ id: listing.id });
	return rows.length === 1;
}

export interface ListingDetails {
	readonly title: string;
	readonly description: string;
	readonly priceMinorUnits: number;
	readonly quantity?: number | undefined;
}

export async function updateListingDetails(
	db: Database,
	listingId: string,
	details: ListingDetails,
): Promise<Listing | undefined> {
	const rows = await db
		.update(listing)
		.set({
			title: details.title,
			description: details.description,
			priceMinorUnits: details.priceMinorUnits,
			...(details.quantity === undefined ? {} : { quantity: details.quantity }),
		})
		.where(and(eq(listing.id, listingId), inArray(listing.status, [ListingStatus.Draft, ListingStatus.Active])))
		.returning();
	return rows[0];
}

export async function setListingQuantity(db: Database, listingId: string, quantity: number): Promise<void> {
	await db.update(listing).set({ quantity }).where(eq(listing.id, listingId));
}

export async function listListingsBySeller(db: Database, sellerId: string): Promise<Listing[]> {
	return db.select().from(listing).where(eq(listing.sellerId, sellerId)).orderBy(desc(listing.createdAt));
}

export type ListingImage = typeof listingImage.$inferSelect;

export async function listListingImages(db: Database, listingIds: readonly string[]): Promise<ListingImage[]> {
	if (listingIds.length === 0) {
		return [];
	}
	return db
		.select()
		.from(listingImage)
		.where(inArray(listingImage.listingId, [...listingIds]))
		.orderBy(asc(listingImage.listingId), asc(listingImage.position));
}

export async function insertListingImage(
	db: Database,
	input: {
		readonly listingId: string;
		readonly storageKey: string;
		readonly width: number;
		readonly height: number;
		readonly maxImages: number;
	},
): Promise<ListingImage | undefined> {
	return db.transaction(async (tx) => {
		await tx.select({ id: listing.id }).from(listing).where(eq(listing.id, input.listingId)).for("update");
		const existing = await tx
			.select({ position: listingImage.position })
			.from(listingImage)
			.where(eq(listingImage.listingId, input.listingId));
		if (existing.length >= input.maxImages) {
			return undefined;
		}
		const position = existing.reduce((highest, row) => Math.max(highest, row.position), -1) + 1;
		const rows = await tx
			.insert(listingImage)
			.values({
				listingId: input.listingId,
				storageKey: input.storageKey,
				width: input.width,
				height: input.height,
				position,
			})
			.returning();
		return rows[0];
	});
}

export async function fillMissingListingImageDimensions(
	db: Database,
	input: { readonly listingId: string; readonly storageKey: string; readonly width: number; readonly height: number },
): Promise<void> {
	await db
		.update(listingImage)
		.set({ width: input.width, height: input.height })
		.where(
			and(
				eq(listingImage.listingId, input.listingId),
				eq(listingImage.storageKey, input.storageKey),
				or(isNull(listingImage.width), isNull(listingImage.height)),
			),
		);
}

export async function deleteListingImage(db: Database, listingId: string, storageKey: string): Promise<boolean> {
	const rows = await db
		.delete(listingImage)
		.where(and(eq(listingImage.listingId, listingId), eq(listingImage.storageKey, storageKey)))
		.returning({ id: listingImage.id });
	return rows.length === 1;
}

export async function findListingsByIds(db: Database, listingIds: readonly string[]): Promise<Listing[]> {
	if (listingIds.length === 0) {
		return [];
	}
	return db
		.select()
		.from(listing)
		.where(inArray(listing.id, [...listingIds]));
}

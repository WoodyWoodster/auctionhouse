import {
	type AttributeDefinitionRow,
	type Catalogue,
	countListingAttributes,
	countListings,
	type Database,
	type FacetCount,
	type Listing,
	type ListingFilters,
	ListingSort,
	loadCatalogue,
	searchListings,
} from "@auctionhouse/db";
import {
	AttributeType,
	type AttributeValue,
	isWithinCategory,
	parseAttributeValue,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export const BROWSE_PAGE_SIZE = 48;
const MAX_FACET_VALUES = 20;
const MAX_QUERY_LENGTH = 120;

export interface BrowseInput {
	readonly verticalId?: string;
	readonly categoryId?: string;
	readonly sellerId?: string;
	readonly query?: string;
	readonly conditionGrades: readonly string[];
	readonly attributes: Readonly<Record<string, readonly string[]>>;
	readonly minPriceMinorUnits?: number;
	readonly maxPriceMinorUnits?: number;
	readonly sort?: ListingSort;
	readonly page: number;
	readonly pageSize?: number;
}

export interface FacetOption {
	readonly value: string;
	readonly count: number;
}

export interface Facet {
	readonly key: string;
	readonly label: string;
	readonly type: AttributeType;
	readonly unit: string | null;
	readonly options: readonly FacetOption[];
}

export interface BrowseResult {
	readonly listings: readonly Listing[];
	readonly total: number;
	readonly page: number;
	readonly pageSize: number;
	readonly sort: ListingSort;
	readonly facets: readonly Facet[];
}

function scopeOf(catalogue: Catalogue, input: BrowseInput): { verticalId?: string; categoryId?: string } {
	if (input.categoryId) {
		const category = catalogue.categories.find((row) => row.id === input.categoryId);
		if (!category) {
			throw new UseCaseError(UseCaseErrorCode.CategoryNotFound);
		}
		return { verticalId: category.verticalId, categoryId: category.id };
	}
	if (input.verticalId) {
		if (!catalogue.verticals.some((row) => row.id === input.verticalId)) {
			throw new UseCaseError(UseCaseErrorCode.CategoryNotFound);
		}
		return { verticalId: input.verticalId };
	}
	return {};
}

function definitionsInScope(
	catalogue: Catalogue,
	scope: { verticalId?: string; categoryId?: string },
): AttributeDefinitionRow[] {
	if (!scope.verticalId) {
		return [];
	}
	const { categoryId } = scope;
	const inVertical = catalogue.attributes.filter((row) => row.verticalId === scope.verticalId);
	const reachable = categoryId
		? inVertical.filter(
				(row) =>
					row.categoryId === null ||
					isWithinCategory(categoryId, row.categoryId) ||
					isWithinCategory(row.categoryId, categoryId),
			)
		: inVertical;
	return reachable.filter((row, index) => reachable.findIndex((other) => other.key === row.key) === index);
}

function attributeFilters(
	definitions: readonly AttributeDefinitionRow[],
	raw: Readonly<Record<string, readonly string[]>>,
	currentYear: number,
): Record<string, AttributeValue[]> {
	const filters: Record<string, AttributeValue[]> = {};
	for (const definition of definitions.filter((row) => row.facetable)) {
		const values = (raw[definition.key] ?? []).flatMap((value) => {
			const parsed = parseAttributeValue(definition, value, currentYear);
			return parsed.ok ? [parsed.value] : [];
		});
		if (values.length > 0) {
			filters[definition.key] = values;
		}
	}
	return filters;
}

function facetOptions(definition: AttributeDefinitionRow, counts: readonly FacetCount[]): FacetOption[] {
	const own = counts.filter((row) => row.key === definition.key);
	if (definition.type === AttributeType.Choice && definition.options) {
		return definition.options.flatMap((value) => {
			const found = own.find((row) => row.value === value);
			return found ? [{ value, count: found.count }] : [];
		});
	}
	return own
		.map(({ value, count }) => ({ value, count }))
		.sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
		.slice(0, MAX_FACET_VALUES);
}

export async function browseListings(db: Database, input: BrowseInput, now: Date): Promise<BrowseResult> {
	const catalogue = await loadCatalogue(db);
	const scope = scopeOf(catalogue, input);
	const definitions = definitionsInScope(catalogue, scope);
	const query = input.query?.trim().slice(0, MAX_QUERY_LENGTH);

	const filters: ListingFilters = {
		...scope,
		...(input.sellerId ? { sellerId: input.sellerId } : {}),
		...(query ? { query } : {}),
		conditionGrades: input.conditionGrades,
		attributes: attributeFilters(definitions, input.attributes, now.getUTCFullYear()),
		...(input.minPriceMinorUnits === undefined ? {} : { minPriceMinorUnits: input.minPriceMinorUnits }),
		...(input.maxPriceMinorUnits === undefined ? {} : { maxPriceMinorUnits: input.maxPriceMinorUnits }),
	};
	const sort = input.sort ?? (query ? ListingSort.Relevance : ListingSort.Newest);
	const facetable = definitions.filter((row) => row.facetable);
	const pageSize = input.pageSize ?? BROWSE_PAGE_SIZE;

	const [listings, total, counts] = await Promise.all([
		searchListings(db, filters, { sort, limit: pageSize, offset: (input.page - 1) * pageSize }),
		countListings(db, filters),
		facetable.length > 0 ? countListingAttributes(db, filters) : Promise.resolve([]),
	]);

	return {
		listings,
		total,
		page: input.page,
		pageSize,
		sort,
		facets: facetable
			.map((definition) => ({
				key: definition.key,
				label: definition.label,
				type: definition.type,
				unit: definition.unit,
				options: facetOptions(definition, counts),
			}))
			.filter((facet) => facet.options.length > 0),
	};
}

import { type Database, ListingSort, loadCatalogue, withDatabase } from "@auctionhouse/db";
import { MAX_CART_LINES } from "@auctionhouse/domain";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { browseListings } from "../use-cases/browse-listings";
import { buildCartLink } from "../use-cases/cart-link";
import { UseCaseError } from "../use-cases/errors";
import { describeListing, describeListings } from "../use-cases/public-listings";

const SERVER_NAME = "krimsy";
const SERVER_VERSION = "1.0.0";
const SEARCH_PAGE_SIZE = 20;

export const McpTool = {
	ListNiches: "list_niches",
	SearchListings: "search_listings",
	GetListing: "get_listing",
	CreateCartLink: "create_cart_link",
} as const;

type McpEnv = Pick<Env, "DB_READ" | "BETTER_AUTH_URL">;

function result(value: unknown) {
	return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

function failure(error: unknown) {
	if (error instanceof UseCaseError) {
		return { isError: true, content: [{ type: "text" as const, text: JSON.stringify({ error: error.code }) }] };
	}
	throw error;
}

export function createMarketplaceMcpServer(env: McpEnv): McpServer {
	const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
	const read = <T>(work: (db: Database) => Promise<T>) => withDatabase(env.DB_READ.connectionString, work);
	const readOnly = { readOnlyHint: true, openWorldHint: false };

	server.registerTool(
		McpTool.ListNiches,
		{
			description:
				"List the marketplace's niches with their categories, condition scales and the attributes listings can be filtered by. Call this first to learn valid niche, category, condition and filter values.",
			inputSchema: z.object({}),
			annotations: readOnly,
		},
		async () => {
			const catalogue = await read(loadCatalogue);
			return result({
				niches: catalogue.verticals.map((vertical) => ({
					id: vertical.id,
					name: vertical.name,
					description: vertical.description,
					categories: catalogue.categories
						.filter((category) => category.verticalId === vertical.id)
						.map(({ id, name, parentId }) => ({ id, name, parentId })),
					conditions: catalogue.conditionGrades
						.filter((grade) => grade.verticalId === vertical.id)
						.map(({ id, label, description }) => ({ id, label, description })),
					filters: catalogue.attributes
						.filter((attribute) => attribute.verticalId === vertical.id && attribute.facetable)
						.map(({ key, label, type, options, unit, categoryId }) => ({ key, label, type, options, unit, categoryId })),
				})),
			});
		},
	);

	server.registerTool(
		McpTool.SearchListings,
		{
			description:
				"Search items for sale. Every argument is optional. Prices are integers in the currency's minor units (cents for USD). Attribute filters need a niche or category and use keys from list_niches.",
			inputSchema: z.object({
				query: z.string().max(120).optional().describe("Free text matched against titles and descriptions"),
				niche: z.string().max(60).optional().describe("Niche id, for example music-gear"),
				category: z.string().max(200).optional().describe("Category id, for example music-gear/guitars/electric"),
				conditions: z.array(z.string().max(60)).max(10).optional().describe("Condition ids from the niche's scale"),
				filters: z
					.record(z.string().max(60), z.array(z.string().max(200)).max(20))
					.optional()
					.describe("Attribute filters, for example { \"brand\": [\"Fender\"] }"),
				min_price_minor_units: z.number().int().min(0).optional(),
				max_price_minor_units: z.number().int().min(0).optional(),
				sort: z.enum(ListingSort).optional(),
				page: z.number().int().min(1).max(50).optional(),
			}),
			annotations: readOnly,
		},
		async (input) => {
			try {
				return await read(async (db) => {
					const found = await browseListings(
						db,
						{
							...(input.niche ? { verticalId: input.niche } : {}),
							...(input.category ? { categoryId: input.category } : {}),
							...(input.query ? { query: input.query } : {}),
							...(input.min_price_minor_units === undefined ? {} : { minPriceMinorUnits: input.min_price_minor_units }),
							...(input.max_price_minor_units === undefined ? {} : { maxPriceMinorUnits: input.max_price_minor_units }),
							...(input.sort ? { sort: input.sort } : {}),
							conditionGrades: input.conditions ?? [],
							attributes: input.filters ?? {},
							page: input.page ?? 1,
							pageSize: SEARCH_PAGE_SIZE,
						},
						new Date(),
					);
					return result({
						total: found.total,
						page: found.page,
						pageSize: found.pageSize,
						listings: await describeListings(db, await loadCatalogue(db), found.listings, env.BETTER_AUTH_URL),
						availableFilters: found.facets,
					});
				});
			} catch (error) {
				return failure(error);
			}
		},
	);

	server.registerTool(
		McpTool.GetListing,
		{
			description: "Get one listing's full details, including its attributes, photos, price and shipping cost.",
			inputSchema: z.object({ id: z.uuid() }),
			annotations: readOnly,
		},
		async ({ id }) => {
			try {
				return result({ listing: await read((db) => describeListing(db, id, env.BETTER_AUTH_URL)) });
			} catch (error) {
				return failure(error);
			}
		},
	);

	server.registerTool(
		McpTool.CreateCartLink,
		{
			description:
				"Build a link that puts the given listings, from any number of sellers, into the buyer's cart. Give the link to the buyer: they open it, sign in and pay once for everything. Nothing is reserved or bought by calling this.",
			inputSchema: z.object({ listing_ids: z.array(z.uuid()).min(1).max(MAX_CART_LINES) }),
			annotations: readOnly,
		},
		async ({ listing_ids }) => {
			try {
				return result({ cartUrl: await read((db) => buildCartLink(db, listing_ids, env.BETTER_AUTH_URL)) });
			} catch (error) {
				return failure(error);
			}
		},
	);

	return server;
}

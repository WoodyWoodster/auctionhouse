import { findSellerById, listRegionConfigs, loadCatalogue, summariseReviews } from "@auctionhouse/db";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { readDatabase } from "../middleware/database";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";

const shopParam = z.object({ id: z.uuid() });

export const catalogueRoutes = new Hono<AppEnv>()
	.get("/catalogue", readDatabase, async (c) => c.json({ catalogue: await loadCatalogue(c.var.db) }))
	.get("/regions", readDatabase, async (c) =>
		c.json({
			regions: (await listRegionConfigs(c.var.db))
				.filter((region) => region.enabled)
				.map(({ region, currency, shipToCountries }) => ({ region, currency, shipToCountries })),
		}),
	)
	.get("/shops/:id", readDatabase, zValidator("param", shopParam), async (c) => {
		const seller = await findSellerById(c.var.db, c.req.valid("param").id);
		if (!seller) {
			throw new UseCaseError(UseCaseErrorCode.ShopNotFound);
		}
		return c.json({
			shop: {
				id: seller.id,
				displayName: seller.displayName,
				region: seller.region,
				traderStatus: seller.traderStatus,
				createdAt: seller.createdAt,
				reviews: await summariseReviews(c.var.db, seller.id),
			},
		});
	});

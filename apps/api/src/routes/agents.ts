import { loadCatalogue } from "@auctionhouse/db";
import { zValidator } from "@hono/zod-validator";
import { createMcpHandler } from "agents/mcp/server";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { createMarketplaceMcpServer } from "../mcp/server";
import { readDatabase } from "../middleware/database";
import { limitAgentRequests } from "../middleware/rate-limit";
import { browseListings } from "../use-cases/browse-listings";
import { describeListings } from "../use-cases/public-listings";

export const MCP_PATH = "/api/mcp";
const FEED_PAGE_SIZE = 500;
const MAX_FEED_PAGE = 200;

const feedParam = z.object({ vertical: z.string().min(1).max(60) });
const feedQuery = z.object({ page: z.coerce.number().int().min(1).max(MAX_FEED_PAGE).default(1) });

export const agentRoutes = new Hono<AppEnv>()
	.all("/mcp", limitAgentRequests, (c) =>
		createMcpHandler(() => createMarketplaceMcpServer(c.env), {
			route: MCP_PATH,
			allowedHostnames: [new URL(c.env.BETTER_AUTH_URL).hostname],
		})(
			c.req.raw,
			c.env,
			c.executionCtx as ExecutionContext,
		),
	)
	.get("/feeds/:vertical", limitAgentRequests, readDatabase, zValidator("param", feedParam), zValidator("query", feedQuery), async (c) => {
		const { vertical } = c.req.valid("param");
		const { page } = c.req.valid("query");
		const found = await browseListings(
			c.var.db,
			{ verticalId: vertical, conditionGrades: [], attributes: {}, page, pageSize: FEED_PAGE_SIZE },
			new Date(),
		);
		const items = await describeListings(c.var.db, await loadCatalogue(c.var.db), found.listings, c.env.BETTER_AUTH_URL);
		return c.json({ niche: vertical, total: found.total, page, pageSize: FEED_PAGE_SIZE, items });
	});

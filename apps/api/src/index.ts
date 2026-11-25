import { Hono } from "hono";

export { ListingDO } from "./durable-objects/listing-do";

const app = new Hono<{ Bindings: Env }>().get("/api/health", (c) => c.json({ ok: true }));

export type AppType = typeof app;

export default app;

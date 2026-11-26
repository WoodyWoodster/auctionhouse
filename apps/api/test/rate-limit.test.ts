import { env } from "cloudflare:test";
import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";
import { limitAuthAttempts } from "../src/middleware/rate-limit";

const LIMIT = 20;
const app = new Hono<{ Bindings: Env }>().use("/*", limitAuthAttempts).all("/*", (c) => c.json({ ok: true }));

function attempt(method: string, ip: string, path = "/sign-in/email") {
	return app.request(path, { method, headers: { "cf-connecting-ip": ip } }, env);
}

const WINDOW_MS = 60_000;
const WINDOW_EDGE_MS = 5_000;

async function startClearOfWindowEdge(): Promise<void> {
	const untilNextWindow = WINDOW_MS - (Date.now() % WINDOW_MS);
	if (untilNextWindow < WINDOW_EDGE_MS) {
		await new Promise((resolve) => setTimeout(resolve, untilNextWindow));
	}
}

describe("limitAuthAttempts", () => {
	beforeEach(startClearOfWindowEdge);

	it("blocks an address once it exceeds the limit within the window", async () => {
		const statuses: number[] = [];
		for (let i = 0; i < LIMIT + 2; i++) {
			statuses.push((await attempt("POST", "203.0.113.1")).status);
		}
		expect(statuses.slice(0, LIMIT)).toEqual(Array(LIMIT).fill(200));
		expect(statuses.slice(LIMIT)).toEqual([429, 429]);
	});

	it("shares one allowance across path spellings and endpoints", async () => {
		const paths = ["/sign-in/email", "/sign-in/email/", "//sign-in//email", "/SIGN-IN/EMAIL", "/sign-in/%65mail", "/sign-up/email"];
		for (let i = 0; i < LIMIT; i++) {
			await attempt("POST", "203.0.113.5", paths[i % paths.length]);
		}
		for (const path of paths) {
			expect((await attempt("POST", "203.0.113.5", path)).status).toBe(429);
		}
	});

	it("counts each address separately", async () => {
		for (let i = 0; i < LIMIT; i++) {
			await attempt("POST", "203.0.113.2");
		}
		expect((await attempt("POST", "203.0.113.2")).status).toBe(429);
		expect((await attempt("POST", "203.0.113.3")).status).toBe(200);
	});

	it("does not limit reads such as session lookups", async () => {
		for (let i = 0; i < LIMIT + 5; i++) {
			expect((await attempt("GET", "203.0.113.4", "/get-session")).status).toBe(200);
		}
	});
});

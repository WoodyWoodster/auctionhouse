import { env } from "cloudflare:test";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { limitAuthAttempts } from "../src/middleware/rate-limit";

const app = new Hono<{ Bindings: Env }>().use("/*", limitAuthAttempts).all("/*", (c) => c.json({ ok: true }));

function attempt(method: string, ip: string, path = "/sign-in/email") {
	return app.request(path, { method, headers: { "cf-connecting-ip": ip } }, env);
}

describe("limitAuthAttempts", () => {
	it("blocks an address after ten attempts on one endpoint within the window", async () => {
		const statuses: number[] = [];
		for (let i = 0; i < 12; i++) {
			statuses.push((await attempt("POST", "203.0.113.1")).status);
		}
		expect(statuses.slice(0, 10)).toEqual(Array(10).fill(200));
		expect(statuses.slice(10)).toEqual([429, 429]);
	});

	it("counts each address separately", async () => {
		for (let i = 0; i < 10; i++) {
			await attempt("POST", "203.0.113.2");
		}
		expect((await attempt("POST", "203.0.113.2")).status).toBe(429);
		expect((await attempt("POST", "203.0.113.3")).status).toBe(200);
	});

	it("does not limit reads such as session lookups", async () => {
		for (let i = 0; i < 15; i++) {
			expect((await attempt("GET", "203.0.113.4", "/get-session")).status).toBe(200);
		}
	});
});

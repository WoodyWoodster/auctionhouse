import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { app } from "../src/app";

const ORIGIN = "http://localhost:3000";
const JSON_HEADERS = { "content-type": "application/json", origin: ORIGIN };

let clientCounter = 0;

export type BindingOverrides = Readonly<Record<string, unknown>>;

export interface RequestOptions {
	readonly method?: string;
	readonly body?: unknown;
}

export interface TestClient {
	readonly email: string;
	request(path: string, options?: RequestOptions): Promise<Response>;
	requestAs(overrides: BindingOverrides, path: string, options?: RequestOptions): Promise<Response>;
	upload(path: string, bytes: Uint8Array): Promise<Response>;
}

async function send(path: string, init: RequestInit, overrides: BindingOverrides = {}): Promise<Response> {
	const ctx = createExecutionContext();
	const response = await app.request(path, init, { ...env, ...overrides }, ctx);
	await waitOnExecutionContext(ctx);
	return response;
}

export interface AnonymousOptions {
	readonly headers?: Readonly<Record<string, string>>;
	readonly bindings?: BindingOverrides;
}

export function anonymous(path: string, options: AnonymousOptions = {}): Promise<Response> {
	return send(path, { headers: { ...options.headers } }, options.bindings);
}

export async function signUp(name: string): Promise<TestClient> {
	clientCounter += 1;
	const address = `198.51.100.${clientCounter}`;
	const email = `${name.toLowerCase()}-${crypto.randomUUID()}@example.com`;
	const response = await send("/api/auth/sign-up/email", {
		method: "POST",
		headers: { ...JSON_HEADERS, "cf-connecting-ip": address },
		body: JSON.stringify({ name, email, password: crypto.randomUUID() }),
	});
	if (response.status !== 200) {
		throw new Error(`sign-up failed with ${response.status}: ${await response.text()}`);
	}
	const cookie = response.headers
		.getSetCookie()
		.map((value) => value.split(";")[0])
		.join("; ");

	const jsonRequest = (options: RequestOptions): RequestInit => ({
		method: options.method ?? "GET",
		headers: { ...JSON_HEADERS, cookie, "cf-connecting-ip": address },
		...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
	});

	return {
		email,
		upload: (path, bytes) =>
			send(path, {
				method: "POST",
				headers: { origin: ORIGIN, cookie, "cf-connecting-ip": address, "content-type": "application/octet-stream" },
				body: bytes,
			}),
		request: (path, options = {}) => send(path, jsonRequest(options)),
		requestAs: (overrides, path, options = {}) => send(path, jsonRequest(options), overrides),
	};
}

import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { app } from "../src/app";

const ORIGIN = "http://localhost:3000";
const JSON_HEADERS = { "content-type": "application/json", origin: ORIGIN };
const COOKIE_PAIR_SEPARATOR = "; ";
const EXPIRED_COOKIE = /;\s*max-age=0/i;

let clientCounter = 0;

export type BindingOverrides = Readonly<Record<string, unknown>>;

export interface RequestOptions {
	readonly method?: string;
	readonly body?: unknown;
	readonly headers?: Readonly<Record<string, string>>;
}

export interface Visitor {
	request(path: string, options?: RequestOptions): Promise<Response>;
	requestAs(overrides: BindingOverrides, path: string, options?: RequestOptions): Promise<Response>;
	upload(path: string, bytes: Uint8Array): Promise<Response>;
	cookies(): string;
	signUp(name: string): Promise<TestClient>;
	signIn(account: Pick<TestClient, "email" | "password">): Promise<void>;
}

export interface TestClient extends Visitor {
	readonly email: string;
	readonly password: string;
}

async function send(path: string, init: RequestInit, overrides: BindingOverrides = {}): Promise<Response> {
	const ctx = createExecutionContext();
	const response = await app.request(path, init, { ...env, ...overrides }, ctx);
	await waitOnExecutionContext(ctx);
	return response;
}

export interface AnonymousOptions {
	readonly method?: string;
	readonly body?: string;
	readonly headers?: Readonly<Record<string, string>>;
	readonly bindings?: BindingOverrides;
}

export function anonymous(path: string, options: AnonymousOptions = {}): Promise<Response> {
	const init = {
		method: options.method ?? "GET",
		headers: { ...options.headers },
		...(options.body === undefined ? {} : { body: options.body }),
	};
	return send(path, init, options.bindings);
}

function cookieJar() {
	const jar = new Map<string, string>();
	return {
		header: () => [...jar].map(([name, value]) => `${name}=${value}`).join(COOKIE_PAIR_SEPARATOR),
		store(response: Response) {
			for (const cookie of response.headers.getSetCookie()) {
				const pair = cookie.split(";")[0] ?? "";
				const name = pair.slice(0, pair.indexOf("="));
				if (EXPIRED_COOKIE.test(cookie)) {
					jar.delete(name);
				} else {
					jar.set(name, pair.slice(name.length + 1));
				}
			}
		},
	};
}

export function visitor(): Visitor {
	clientCounter += 1;
	const address = `198.51.100.${clientCounter}`;
	const jar = cookieJar();

	const identity = () => ({
		origin: ORIGIN,
		"cf-connecting-ip": address,
		...(jar.header() === "" ? {} : { cookie: jar.header() }),
	});
	const jsonRequest = (options: RequestOptions): RequestInit => ({
		method: options.method ?? "GET",
		headers: { ...JSON_HEADERS, ...identity(), ...options.headers },
		...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
	});
	const exchange = async (path: string, init: RequestInit, overrides?: BindingOverrides) => {
		const response = await send(path, init, overrides);
		jar.store(response);
		return response;
	};
	const authenticate = async (path: string, body: unknown) => {
		const response = await exchange(path, jsonRequest({ method: "POST", body }));
		if (response.status !== 200) {
			throw new Error(`${path} failed with ${response.status}: ${await response.text()}`);
		}
	};

	const client: Visitor = {
		upload: (path, bytes) =>
			exchange(path, {
				method: "POST",
				headers: { ...identity(), "content-type": "application/octet-stream" },
				body: bytes,
			}),
		request: (path, options = {}) => exchange(path, jsonRequest(options)),
		requestAs: (overrides, path, options = {}) => exchange(path, jsonRequest(options), overrides),
		cookies: jar.header,
		async signUp(name) {
			const email = `${name.toLowerCase()}-${crypto.randomUUID()}@example.com`;
			const password = crypto.randomUUID();
			await authenticate("/api/auth/sign-up/email", { name, email, password });
			return { ...client, email, password };
		},
		signIn: ({ email, password }) => authenticate("/api/auth/sign-in/email", { email, password }),
	};
	return client;
}

export function signUp(name: string): Promise<TestClient> {
	return visitor().signUp(name);
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_WINDOW_EDGE_MS = 5_000;

export async function startClearOfRateLimitWindowEdge(): Promise<void> {
	const untilNextWindow = RATE_LIMIT_WINDOW_MS - (Date.now() % RATE_LIMIT_WINDOW_MS);
	if (untilNextWindow < RATE_LIMIT_WINDOW_EDGE_MS) {
		await new Promise((resolve) => setTimeout(resolve, untilNextWindow));
	}
}

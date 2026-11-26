import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";
import { TEST_DATABASE_URL } from "./test/test-database.ts";

export default defineConfig({
	test: { globalSetup: ["./test/global-setup.ts"] },
	plugins: [
		cloudflareTest({
			wrangler: { configPath: "./wrangler.jsonc" },
			miniflare: {
				hyperdrives: { DB: TEST_DATABASE_URL, DB_READ: TEST_DATABASE_URL },
				bindings: {
					BETTER_AUTH_SECRET: "test-only-secret-not-used-anywhere-real",
					BETTER_AUTH_URL: "http://localhost:3000",
					STRIPE_SECRET_KEY: "sk_test_placeholder",
					STRIPE_WEBHOOK_SECRET: "whsec_placeholder",
					EASYPOST_API_KEY: "",
					TYPESAFE_API_KEY: "",
					AI_GATEWAY_TOKEN: "",
					EASYPOST_WEBHOOK_SECRET: "easypost-test-secret",
				},
			},
		}),
	],
});

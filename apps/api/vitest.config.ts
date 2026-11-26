import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: "./wrangler.jsonc" },
			miniflare: {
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

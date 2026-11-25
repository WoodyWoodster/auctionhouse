import { type Database, schema } from "@auctionhouse/db";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";

const CLIENT_IP_HEADER = "cf-connecting-ip";

export function createAuth(env: Pick<Env, "BETTER_AUTH_SECRET" | "BETTER_AUTH_URL">, db: Database) {
	return betterAuth({
		secret: env.BETTER_AUTH_SECRET,
		baseURL: env.BETTER_AUTH_URL,
		database: drizzleAdapter(db, { provider: "pg", schema }),
		emailAndPassword: { enabled: true },
		advanced: {
			ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
		},
	});
}

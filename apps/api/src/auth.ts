import { type Database, schema } from "@auctionhouse/db";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { expo } from "@better-auth/expo";
import { APP_SCHEME } from "@auctionhouse/domain";
import { betterAuth } from "better-auth";

const CLIENT_IP_HEADER = "cf-connecting-ip";
const APP_ORIGIN = `${APP_SCHEME}://`;
const EXPO_DEVELOPMENT_ORIGINS = ["exp://", "exp://**"];
const LOCAL_HOSTNAME = "localhost";

function trustedOrigins(baseUrl: string): string[] {
	return new URL(baseUrl).hostname === LOCAL_HOSTNAME ? [APP_ORIGIN, ...EXPO_DEVELOPMENT_ORIGINS] : [APP_ORIGIN];
}

export function createAuth(env: Pick<Env, "BETTER_AUTH_SECRET" | "BETTER_AUTH_URL">, db: Database) {
	return betterAuth({
		secret: env.BETTER_AUTH_SECRET,
		baseURL: env.BETTER_AUTH_URL,
		database: drizzleAdapter(db, { provider: "pg", schema }),
		emailAndPassword: { enabled: true },
		plugins: [expo()],
		trustedOrigins: trustedOrigins(env.BETTER_AUTH_URL),
		advanced: {
			ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
		},
	});
}

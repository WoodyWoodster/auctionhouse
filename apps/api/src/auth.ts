import { type Database, findActiveSuspension, schema } from "@auctionhouse/db";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { expo } from "@better-auth/expo";
import { APP_SCHEME } from "@auctionhouse/domain";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";

const CLIENT_IP_HEADER = "cf-connecting-ip";
const APP_ORIGIN = `${APP_SCHEME}://`;
const EXPO_DEVELOPMENT_ORIGINS = ["exp://", "exp://**"];
const LOCAL_HOSTNAME = "localhost";

export const ACCOUNT_SUSPENDED_AUTH_CODE = "ACCOUNT_SUSPENDED";
const ACCOUNT_SUSPENDED_MESSAGE = "This account is suspended.";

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
		databaseHooks: {
			session: {
				create: {
					before: async (session) => {
						if (await findActiveSuspension(db, session.userId)) {
							throw new APIError("FORBIDDEN", {
								code: ACCOUNT_SUSPENDED_AUTH_CODE,
								message: ACCOUNT_SUSPENDED_MESSAGE,
							});
						}
					},
				},
			},
		},
		trustedOrigins: trustedOrigins(env.BETTER_AUTH_URL),
		advanced: {
			ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
		},
	});
}

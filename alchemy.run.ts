import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import { Path } from "effect/Path";
import * as Redacted from "effect/Redacted";

const COMPATIBILITY = { flags: ["nodejs_compat"], date: "2026-11-23" };
const DATABASE_REGION = "aws:us-west-2";
const POSTGRES_DEFAULT_PORT = 5432;

function databaseOrigin(connectionString: Redacted.Redacted<string>) {
	const url = new URL(Redacted.value(connectionString));
	return {
		scheme: "postgres" as const,
		host: url.hostname,
		port: url.port ? Number(url.port) : POSTGRES_DEFAULT_PORT,
		database: url.pathname.slice(1),
		user: decodeURIComponent(url.username),
		password: Redacted.make(decodeURIComponent(url.password)),
	};
}

export default Alchemy.Stack(
	"Auctionhouse",
	{
		providers: Cloudflare.providers(),
		state: Cloudflare.state(),
	},
	Effect.gen(function* () {
		const path = yield* Path;
		const origin = databaseOrigin(yield* Config.Redacted("DATABASE_URL"));

		const database = yield* Cloudflare.Hyperdrive.Connection("Database", {
			name: "auctionhouse-db",
			origin,
			caching: { disabled: true },
		});
		const readDatabase = yield* Cloudflare.Hyperdrive.Connection("ReadDatabase", {
			name: "auctionhouse-db-read",
			origin,
		});

		const api = yield* Cloudflare.Worker("Api", {
			name: "auctionhouse-api",
			main: new URL("./apps/api/src/index.ts", import.meta.url).href,
			compatibility: COMPATIBILITY,
			placement: { region: DATABASE_REGION },
			env: {
				LISTING: Cloudflare.DurableObject("ListingDO"),
				DB: database,
				DB_READ: readDatabase,
				AUTH_RATE_LIMIT: Cloudflare.RateLimit("AUTH_RATE_LIMIT", {
					namespaceId: 1001,
					simple: { limit: 20, period: 60 },
				}),
				BETTER_AUTH_URL: yield* Config.String("BETTER_AUTH_URL"),
				ADMIN_USER_IDS: yield* Config.String("ADMIN_USER_IDS").pipe(Config.withDefault("")),
				BETTER_AUTH_SECRET: yield* Config.Redacted("BETTER_AUTH_SECRET"),
				STRIPE_SECRET_KEY: yield* Config.Redacted("STRIPE_SECRET_KEY"),
				STRIPE_WEBHOOK_SECRET: yield* Config.Redacted("STRIPE_WEBHOOK_SECRET"),
			},
		});

		const website = yield* Cloudflare.Website.Vite("Web", {
			name: "auctionhouse-web",
			rootDir: path.resolve(import.meta.dirname, "apps/web"),
			compatibility: COMPATIBILITY,
			main: "src/server.ts",
			env: { API: api },
		});

		return { websiteUrl: website.url.as<string>() };
	}),
);

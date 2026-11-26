import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import { Stack } from "alchemy/Stack";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import { Path } from "effect/Path";
import * as Redacted from "effect/Redacted";

const COMPATIBILITY = { flags: ["nodejs_compat"], date: "2026-11-01" };
const LOCAL_API_PORT = 8787;
const LOCAL_WEB_PORT = 3000;
const LOCAL_URL = `http://localhost:${LOCAL_WEB_PORT}`;
const DATABASE_REGION = "aws:us-west-2";
const PAYOUT_SWEEP_CRON = "17 * * * *";
const RECONCILIATION_CRON = "41 9 * * *";
const NOT_CONFIGURED = Redacted.make("");
const POSTGRES_DEFAULT_PORT = 5432;
const PRIMARY_POOL_SIZE = 8;
const READ_POOL_SIZE = 5;
const DEVELOPMENT_STAGE = "dev";
const LOCAL_DATABASE_NAME = "auctionhouse";
const localDatabase = (database: string) =>
	({
		scheme: "postgres",
		host: "localhost",
		port: POSTGRES_DEFAULT_PORT,
		database,
		user: "postgres",
		password: Redacted.make("postgres"),
		sslmode: "disable",
	}) as const;
const SITE_DOMAIN = "krimsy.com";
const DEVELOPMENT_URL = `https://${SITE_DOMAIN}`;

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
		const stack = yield* Stack;
		const named = (base: string) => (stack.stage === DEVELOPMENT_STAGE ? base : `${base}-${stack.stage}`);
		const origin = databaseOrigin(yield* Config.Redacted("DATABASE_URL"));
		const LOCAL_DATABASE = localDatabase(
			yield* Config.String("LOCAL_DATABASE_NAME").pipe(Config.withDefault(LOCAL_DATABASE_NAME)),
		);

		const database = yield* Cloudflare.Hyperdrive.Connection("Database", {
			name: named("auctionhouse-db"),
			origin,
			caching: { disabled: true },
			originConnectionLimit: PRIMARY_POOL_SIZE,
			dev: LOCAL_DATABASE,
		});
		const readDatabase = yield* Cloudflare.Hyperdrive.Connection("ReadDatabase", {
			name: named("auctionhouse-db-read"),
			origin,
			originConnectionLimit: READ_POOL_SIZE,
			dev: LOCAL_DATABASE,
		});

		const images = yield* Cloudflare.R2.Bucket("Images", { name: named("auctionhouse-images") });
		const aiGateway = yield* Cloudflare.AI.Gateway("AiGateway", { id: named("auctionhouse"), collectLogs: true });

		const api = yield* Cloudflare.Worker("Api", {
			name: named("auctionhouse-api"),
			main: new URL("./apps/api/src/index.ts", import.meta.url).href,
			compatibility: COMPATIBILITY,
			placement: { region: DATABASE_REGION },
			workersDev: false,
			crons: [PAYOUT_SWEEP_CRON, RECONCILIATION_CRON],
			dev: { port: LOCAL_API_PORT, strictPort: true },
			env: {
				LISTING: Cloudflare.DurableObject("ListingDO"),
				CART: Cloudflare.DurableObject("CartDO"),
				PAYOUT_WORKFLOW: Cloudflare.Workflow<{ subOrderId: string }>("PayoutWorkflow", {
					className: "PayoutWorkflow",
					workflowName: named("auctionhouse-payout"),
				}),
				DB: database,
				DB_READ: readDatabase,
				IMAGES: images,
				IMAGE_RESIZER: Cloudflare.Images.Images("IMAGE_RESIZER"),
				AUTH_RATE_LIMIT: Cloudflare.RateLimit("AUTH_RATE_LIMIT", {
					namespaceId: 1001,
					simple: { limit: 20, period: 60 },
				}),
				AGENT_RATE_LIMIT: Cloudflare.RateLimit("AGENT_RATE_LIMIT", {
					namespaceId: 1002,
					simple: { limit: 120, period: 60 },
				}),
				AI: Cloudflare.Workers.AI(),
				EMAIL: Cloudflare.Email.SendEmail("Email"),
				AI_GATEWAY_ID: aiGateway.gatewayId,
				MESSAGE_RATE_LIMIT: Cloudflare.RateLimit("MESSAGE_RATE_LIMIT", {
					namespaceId: 1003,
					simple: { limit: 30, period: 60 },
				}),
				GUEST_CART_RATE_LIMIT: Cloudflare.RateLimit("GUEST_CART_RATE_LIMIT", {
					namespaceId: 1004,
					simple: { limit: 60, period: 60 },
				}),
				BETTER_AUTH_URL: yield* Config.String("BETTER_AUTH_URL").pipe(
					Config.withDefault(stack.stage === DEVELOPMENT_STAGE ? DEVELOPMENT_URL : LOCAL_URL),
				),
				ADMIN_USER_IDS: yield* Config.String("ADMIN_USER_IDS").pipe(Config.withDefault("")),
				BETTER_AUTH_SECRET: yield* Config.Redacted("BETTER_AUTH_SECRET"),
				STRIPE_SECRET_KEY: yield* Config.Redacted("STRIPE_SECRET_KEY"),
				STRIPE_WEBHOOK_SECRET: yield* Config.Redacted("STRIPE_WEBHOOK_SECRET"),
				EASYPOST_API_KEY: yield* Config.Redacted("EASYPOST_API_KEY").pipe(Config.withDefault(NOT_CONFIGURED)),
				AI_GATEWAY_TOKEN: yield* Config.Redacted("AI_GATEWAY_TOKEN").pipe(Config.withDefault(NOT_CONFIGURED)),
				TYPESAFE_API_KEY: yield* Config.Redacted("TYPESAFE_API_KEY").pipe(Config.withDefault(NOT_CONFIGURED)),
				EASYPOST_WEBHOOK_SECRET: yield* Config.Redacted("EASYPOST_WEBHOOK_SECRET").pipe(
					Config.withDefault(NOT_CONFIGURED),
				),
			},
		});

		const website = yield* Cloudflare.Website.Vite("Web", {
			name: named("auctionhouse-web"),
			rootDir: path.resolve(import.meta.dirname, "apps/web"),
			compatibility: COMPATIBILITY,
			main: "src/server.ts",
			dev: { port: LOCAL_WEB_PORT, strictPort: true },
			...(stack.stage === DEVELOPMENT_STAGE ? { domain: { name: SITE_DOMAIN, redirects: [`www.${SITE_DOMAIN}`] } } : {}),
			env: {
				API: api,
				CANONICAL_ORIGIN: stack.stage === DEVELOPMENT_STAGE ? DEVELOPMENT_URL : "",
			},
		});

		return { websiteUrl: website.url.as<string>() };
	}),
);

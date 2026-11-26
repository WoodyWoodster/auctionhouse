import * as Cloudflare from "@alchemy.run/cloudflare";
import * as GitHub from "@alchemy.run/github";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Redacted from "effect/Redacted";

const SITE_ZONE_ID = "06075f1259f2a3a1dd0ffcb16b84e822";
const REPOSITORY = { owner: "WoodyWoodster", repository: "auctionhouse" };

export default Alchemy.Stack(
	"AuctionhouseCi",
	{
		providers: Layer.mergeAll(Cloudflare.providers(), GitHub.providers()),
		state: Cloudflare.state(),
	},
	Effect.gen(function* () {
		const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment;

		const deployToken = yield* Cloudflare.ApiToken.AccountApiToken("DeployToken", {
			accountId,
			policies: [
				{
					effect: "allow",
					permissionGroups: [
						"Workers Scripts Write",
						"Hyperdrive Write",
						"Workers R2 Storage Write",
						"Secrets Store Write",
						"AI Gateway Write",
					],
					resources: { [`com.cloudflare.api.account.${accountId}`]: "*" },
				},
				{
					effect: "allow",
					permissionGroups: ["Zone Read", "DNS Write", "Workers Routes Write", "Dynamic URL Redirects Write"],
					resources: { [`com.cloudflare.api.account.zone.${SITE_ZONE_ID}`]: "*" },
				},
			],
		});

		yield* GitHub.Secret("CloudflareApiToken", {
			...REPOSITORY,
			name: "CLOUDFLARE_API_TOKEN",
			value: deployToken.value,
		});
		const gatewayToken = yield* Cloudflare.ApiToken.AccountApiToken("AiGatewayRunToken", {
			accountId,
			policies: [
				{
					effect: "allow",
					permissionGroups: ["AI Gateway Run"],
					resources: { [`com.cloudflare.api.account.${accountId}`]: "*" },
				},
			],
		});
		yield* GitHub.Secret("AiGatewayToken", {
			...REPOSITORY,
			name: "AI_GATEWAY_TOKEN",
			value: gatewayToken.value,
		});

		yield* GitHub.Secret("CloudflareAccountId", {
			...REPOSITORY,
			name: "CLOUDFLARE_ACCOUNT_ID",
			value: Redacted.make(accountId),
		});
	}),
);

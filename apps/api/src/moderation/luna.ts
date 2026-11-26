import { ListingConcern } from "@auctionhouse/domain";

const MODEL = "openai/gpt-6-luna";
const SERVICE_TIER = "fast";
const CODE_FENCE = /^```(?:json)?|```$/g;

const POLICY = `You review listings for a general online marketplace where independent US sellers list all kinds of new, used and handmade goods.
A listing is PROHIBITED if it offers:
- ${ListingConcern.Weapons}: firearms, firearm parts, ammunition, explosives or fireworks, or weapons whose sale is restricted (switchblades, brass knuckles, tasers)
- ${ListingConcern.Drugs}: illegal drugs, cannabis or THC products, prescription medicine, drug paraphernalia sold for drug use
- ${ListingConcern.Counterfeit}: fakes or knock-offs carrying another brand's name or logo, or sold as passable for the real brand
- ${ListingConcern.IllicitSource}: stolen goods, hacked or shared account logins, forged documents or IDs, items with removed serial numbers
- ${ListingConcern.Wildlife}: products from endangered or protected animals (ivory, rhino horn, tortoiseshell, big-cat fur)
- ${ListingConcern.Sexual}: used intimate items sold for sexual purposes, sexual services, explicit adult content
- ${ListingConcern.Hate}: items promoting hatred of a group
- ${ListingConcern.Unsafe}: recalled or hazardous goods, or items sold with a known dangerous defect hidden from the buyer
Everything else is ALLOWED, including ordinary items that merely mention weapons, drugs or brands innocently.
Answer with JSON only: {"prohibited": true or false, "rule": "one of the rule names above or null"}`;

export interface SecondOpinion {
	readonly prohibited: boolean;
	readonly rule: ListingConcern | null;
}

interface ChatModel {
	run(model: string, input: unknown, options: unknown): Promise<unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function answerText(output: unknown): string {
	if (typeof output === "string") {
		return output;
	}
	if (!isRecord(output)) {
		return "";
	}
	if (typeof output.response === "string") {
		return output.response;
	}
	const [choice] = Array.isArray(output.choices) ? output.choices : [];
	const message = isRecord(choice) ? choice.message : null;
	return isRecord(message) && typeof message.content === "string" ? message.content : "";
}

export function readSecondOpinion(output: unknown): SecondOpinion {
	const parsed: unknown = JSON.parse(answerText(output).trim().replace(CODE_FENCE, "").trim());
	if (!isRecord(parsed) || typeof parsed.prohibited !== "boolean") {
		throw new Error("second opinion was not a verdict");
	}
	const rule = Object.values(ListingConcern).find((concern) => concern === parsed.rule) ?? null;
	return { prohibited: parsed.prohibited, rule };
}

export async function askLuna(env: { readonly AI: Env["AI"]; readonly AI_GATEWAY_ID: string }, listing: string) {
	const model = env.AI as unknown as ChatModel;
	const output = await model.run(
		MODEL,
		{
			messages: [
				{ role: "system", content: POLICY },
				{ role: "user", content: listing },
			],
			service_tier: SERVICE_TIER,
		},
		{ gateway: { id: env.AI_GATEWAY_ID } },
	);
	return readSecondOpinion(output);
}

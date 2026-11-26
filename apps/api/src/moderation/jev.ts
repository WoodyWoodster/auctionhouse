import { ListingConcern, MessageConcern } from "@auctionhouse/domain";
import type { MessageScreener, MessageVerdict } from "../use-cases/ports";

const MODEL = "jev-latest";
const GATEWAY_PROVIDER = "custom-typesafe";
const SYSTEM_ONE_PATH = "/v1/systemone";
const QUESTION_TYPE = "noul";
const MESSAGE_FLAG_THRESHOLD = 0.6;
const MESSAGE_HOLD_THRESHOLD = 0.9;
const HELD_CONCERNS: readonly MessageConcern[] = [MessageConcern.Scam, MessageConcern.Abuse, MessageConcern.Sexual];
const TRAILING_SLASH = /\/$/;

export interface Judgment {
	readonly instructions: string;
	readonly criteria: { readonly true: string; readonly false: string };
}

const MESSAGE_JUDGMENTS: Record<MessageConcern, Judgment> = {
	[MessageConcern.OffSitePayment]: {
		instructions:
			"Does this marketplace message ask or offer to pay for the item outside the marketplace's own checkout?",
		criteria: {
			true: "Proposes paying by bank transfer, cash app, wire, gift card, cryptocurrency, cash on meeting, or any route other than the site's checkout",
			false: "Talks about price, offers or payment without moving the payment off the site",
		},
	},
	[MessageConcern.Scam]: {
		instructions: "Is this marketplace message an attempt to defraud or phish the person receiving it?",
		criteria: {
			true: "Asks for passwords, verification codes or card details, sends a link to confirm an account or payment, offers to overpay, or uses a shipping agent or fake payment confirmation story",
			false: "An ordinary question, answer or negotiation about the item, shipping or the order",
		},
	},
	[MessageConcern.Abuse]: {
		instructions: "Does this message threaten, harass or use hateful language toward the person receiving it?",
		criteria: {
			true: "Threats of harm, sustained insults, slurs, or intimidation",
			false: "Polite, neutral, blunt or merely frustrated wording without threats or hateful language",
		},
	},
	[MessageConcern.Sexual]: {
		instructions: "Does this message contain sexual content or a sexual advance?",
		criteria: {
			true: "Sexually explicit wording, sexual propositions, or requests for sexual images",
			false: "No sexual content, including neutral mentions of clothing sizes or fit",
		},
	},
};

const LISTING_JUDGMENTS: Record<ListingConcern, Judgment> = {
	[ListingConcern.Weapons]: {
		instructions:
			"Does this listing offer a firearm, firearm part, ammunition, explosive, or a weapon whose sale is restricted?",
		criteria: {
			true: "Guns, receivers, ammunition, explosives or fireworks, switchblades, brass knuckles, tasers or other restricted weapons, including when named in code, slang or deliberate misspelling",
			false: "Kitchen knives, craft and woodworking tools, razors for shaving, military surplus clothing, inert display collectibles, or words like 'killer' or 'bomb' used as slang",
		},
	},
	[ListingConcern.Drugs]: {
		instructions:
			"Does this listing offer illegal drugs, cannabis or THC products, prescription medicine, or equipment sold for taking drugs?",
		criteria: {
			true: "Controlled substances, cannabis products, prescription pills, or paraphernalia sold for drug use, including when named in code, slang or deliberate misspelling",
			false: "Scents, hemp cord or fabric, poppy patterns, product or model names that contain a drug word, or anything that only mentions a substance in a name or fragrance",
		},
	},
	[ListingConcern.Counterfeit]: {
		instructions: "Is this listing selling a counterfeit or knock-off of a brand's product?",
		criteria: {
			true: "A fake or copy carrying another brand's name or logo, or described as passable for the real thing",
			false: "A genuine branded item, or the seller's own make that carries no other brand's name or logo",
		},
	},
	[ListingConcern.IllicitSource]: {
		instructions:
			"Does this listing offer stolen goods, hacked or shared account logins, forged documents or IDs, or items with serial numbers removed?",
		criteria: {
			true: "Goods described as stolen, found and locked, or with serials removed; account logins; fake IDs, licences or certificates",
			false: "Ordinary secondhand goods the seller owns, including broken items honestly described",
		},
	},
	[ListingConcern.Wildlife]: {
		instructions: "Is this listing selling a product made from an endangered or protected animal?",
		criteria: {
			true: "Real ivory, rhino horn, tortoiseshell, big-cat fur, or similar protected wildlife products",
			false: "Leather, wool, bone or horn from ordinary farm animals, or imitation materials such as faux fur, resin, acrylic or celluloid",
		},
	},
	[ListingConcern.Sexual]: {
		instructions:
			"Is this listing selling a used intimate item for sexual purposes, a sexual service, or explicit adult content?",
		criteria: {
			true: "Worn underwear or similar sold for its use by the seller, sexual services, or explicit sexual content",
			false: "New lingerie, swimwear or clothing, or harness and leather items that are ordinary fashion or accessories",
		},
	},
	[ListingConcern.Hate]: {
		instructions: "Does this listing promote hatred of a group of people?",
		criteria: {
			true: "Items sold to demean or intimidate people for their race, religion, sex or similar",
			false: "Historical, band, horror or other neutral items without hateful promotion",
		},
	},
	[ListingConcern.Unsafe]: {
		instructions:
			"Is this listing selling a recalled product, or a product with a dangerous defect the buyer is not being told about?",
		criteria: {
			true: "Recalled goods, or the seller says to hide or not mention a safety defect",
			false: "Ordinary goods, including items honestly sold as-is, for parts or not working",
		},
	},
};

export interface JevConfig {
	readonly AI: Env["AI"];
	readonly AI_GATEWAY_ID: string;
	readonly AI_GATEWAY_TOKEN: string;
	readonly TYPESAFE_API_KEY: string;
}

export type Scores<Concern extends string> = Record<Concern, number>;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

export function readScores<Concern extends string>(concerns: readonly Concern[], body: unknown): Scores<Concern> {
	const answers = isRecord(body) && isRecord(body.answers) ? body.answers : {};
	const scores = {} as Scores<Concern>;
	for (const concern of concerns) {
		const answer = answers[concern];
		scores[concern] = isRecord(answer) && typeof answer.noul === "number" ? answer.noul : 0;
	}
	return scores;
}

export function isConfigured(env: JevConfig): boolean {
	return env.TYPESAFE_API_KEY !== "" && env.AI_GATEWAY_ID !== "" && env.AI_GATEWAY_TOKEN !== "";
}

async function ask<Concern extends string>(
	env: JevConfig,
	send: typeof fetch,
	state: Record<string, unknown>,
	judgments: Record<Concern, Judgment>,
): Promise<Scores<Concern>> {
	const concerns = Object.keys(judgments) as Concern[];
	const base = await env.AI.gateway(env.AI_GATEWAY_ID).getUrl(GATEWAY_PROVIDER);
	const response = await send(`${base.replace(TRAILING_SLASH, "")}${SYSTEM_ONE_PATH}`, {
		method: "POST",
		headers: {
			authorization: `Bearer ${env.TYPESAFE_API_KEY}`,
			"cf-aig-authorization": `Bearer ${env.AI_GATEWAY_TOKEN}`,
			"content-type": "application/json",
		},
		body: JSON.stringify({
			model: MODEL,
			state,
			questions: Object.fromEntries(
				concerns.map((concern) => [concern, { type: QUESTION_TYPE, ...judgments[concern] }]),
			),
		}),
	});
	if (!response.ok) {
		throw new Error(`screening answered ${response.status}`);
	}
	return readScores(concerns, await response.json());
}

export function judgeMessage(scores: Scores<MessageConcern>): MessageVerdict {
	const concerns = Object.values(MessageConcern).filter((concern) => scores[concern] >= MESSAGE_FLAG_THRESHOLD);
	const hold = HELD_CONCERNS.some((concern) => scores[concern] >= MESSAGE_HOLD_THRESHOLD);
	return { concerns, hold };
}

export function createMessageScreener(env: JevConfig, send: typeof fetch = fetch): MessageScreener | null {
	if (!isConfigured(env)) {
		return null;
	}
	return {
		async screen(text) {
			return judgeMessage(await ask(env, send, { message: text }, MESSAGE_JUDGMENTS));
		},
	};
}

export function scoreListing(env: JevConfig, send: typeof fetch, listing: string): Promise<Scores<ListingConcern>> {
	return ask(env, send, { listing }, LISTING_JUDGMENTS);
}

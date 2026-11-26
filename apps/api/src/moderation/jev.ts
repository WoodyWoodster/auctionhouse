import { MessageConcern } from "@auctionhouse/domain";
import type { TextModerator, TextReview } from "../use-cases/ports";

const MODEL = "jev-latest";
const GATEWAY_PROVIDER = "custom-typesafe";
const SYSTEM_ONE_ENDPOINT = "v1/systemone";
const QUESTION_TYPE = "noul";
const FLAG_THRESHOLD = 0.8;

interface Judgment {
	readonly instructions: string;
	readonly criteria: { readonly true: string; readonly false: string };
}

const JUDGMENTS: Record<MessageConcern, Judgment> = {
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

const CONCERNS: readonly MessageConcern[] = Object.values(MessageConcern);

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

export function readConcerns(body: unknown): TextReview {
	const answers = isRecord(body) && isRecord(body.answers) ? body.answers : {};
	const categories = CONCERNS.filter((concern) => {
		const answer = answers[concern];
		return isRecord(answer) && typeof answer.noul === "number" && answer.noul >= FLAG_THRESHOLD;
	});
	return { flagged: categories.length > 0, categories };
}

export interface JevConfig {
	readonly AI: Env["AI"];
	readonly AI_GATEWAY_ID: string;
	readonly TYPESAFE_API_KEY: string;
}

export function createJevModerator(env: JevConfig): TextModerator | null {
	if (env.TYPESAFE_API_KEY === "" || env.AI_GATEWAY_ID === "") {
		return null;
	}
	return {
		async review(text) {
			const response = await env.AI.gateway(env.AI_GATEWAY_ID).run({
				provider: GATEWAY_PROVIDER,
				endpoint: SYSTEM_ONE_ENDPOINT,
				headers: { Authorization: `Bearer ${env.TYPESAFE_API_KEY}`, "Content-Type": "application/json" },
				query: {
					model: MODEL,
					state: { message: text },
					questions: Object.fromEntries(
						CONCERNS.map((concern) => [concern, { type: QUESTION_TYPE, ...JUDGMENTS[concern] }]),
					),
				},
			});
			if (!response.ok) {
				throw new Error(`message screening answered ${response.status}`);
			}
			return readConcerns(await response.json());
		},
	};
}

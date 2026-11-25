import type { TextModerator, TextReview } from "../use-cases/ports";

const MODEL = "@cf/meta/llama-guard-3-8b";
const UNSAFE_VERDICT = "unsafe";
const CATEGORY_SEPARATOR = ",";

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

export function readVerdict(output: unknown): TextReview {
	const response = isRecord(output) ? output.response : output;
	const text = typeof response === "string" ? response : isRecord(response) ? JSON.stringify(response) : "";
	const [verdict = "", categories = ""] = text.trim().split("\n");
	if (verdict.trim().toLowerCase() !== UNSAFE_VERDICT) {
		return { flagged: false, categories: [] };
	}
	return {
		flagged: true,
		categories: categories
			.split(CATEGORY_SEPARATOR)
			.map((category) => category.trim())
			.filter((category) => category !== ""),
	};
}

export function createLlamaGuardModerator(env: Pick<Env, "AI" | "AI_GATEWAY_ID">): TextModerator {
	return {
		async review(text) {
			const output: unknown = await env.AI.run(
				MODEL,
				{ messages: [{ role: "user", content: text }] },
				env.AI_GATEWAY_ID === "" ? {} : { gateway: { id: env.AI_GATEWAY_ID } },
			);
			return readVerdict(output);
		},
	};
}

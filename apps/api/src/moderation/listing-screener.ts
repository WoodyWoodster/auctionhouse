import { ListingConcern } from "@auctionhouse/domain";
import type { TextModerator, TextReview } from "../use-cases/ports";
import { isConfigured, type JevConfig, type Scores, scoreListing } from "./jev";
import { askLuna, type SecondOpinion } from "./luna";

const CLEAR_BELOW = 0.2;
const FLAG_FROM = 0.8;
const CONCERNS: readonly ListingConcern[] = Object.values(ListingConcern);
const CLEAR: TextReview = { flagged: false, categories: [] };

export interface ListingJudges {
	score(listing: string): Promise<Scores<ListingConcern>>;
	secondOpinion(listing: string): Promise<SecondOpinion>;
}

function strongest(scores: Scores<ListingConcern>): ListingConcern {
	return CONCERNS.reduce((top, concern) => (scores[concern] > scores[top] ? concern : top));
}

export function screenWith(judges: ListingJudges): TextModerator {
	return {
		async review(listing) {
			const scores = await judges.score(listing);
			const certain = CONCERNS.filter((concern) => scores[concern] >= FLAG_FROM);
			if (certain.length > 0) {
				return { flagged: true, categories: certain };
			}
			const likeliest = strongest(scores);
			if (scores[likeliest] < CLEAR_BELOW) {
				return CLEAR;
			}
			try {
				const opinion = await judges.secondOpinion(listing);
				return opinion.prohibited ? { flagged: true, categories: [opinion.rule ?? likeliest] } : CLEAR;
			} catch (error) {
				console.error(JSON.stringify({ message: "listing_second_opinion_failed", error: String(error) }));
				return { flagged: true, categories: [likeliest] };
			}
		},
	};
}

export function createListingScreener(env: JevConfig, send: typeof fetch = fetch): TextModerator | null {
	if (!isConfigured(env)) {
		return null;
	}
	return screenWith({
		score: (listing) => scoreListing(env, send, listing),
		secondOpinion: (listing) => askLuna(env, listing),
	});
}

import { type Database, flagMessage, listFlaggedMessages, type Message } from "@auctionhouse/db";
import { MessageConcern } from "@auctionhouse/domain";
import type { TextModerator } from "./ports";
import { ScreeningOutcome } from "./screen-listing";

const CONCERN_SEPARATOR = ",";
const FLAGGED_MESSAGES_SHOWN = 50;
const KNOWN_CONCERNS: readonly string[] = Object.values(MessageConcern);

function isConcern(value: string): value is MessageConcern {
	return KNOWN_CONCERNS.includes(value);
}

export async function screenMessage(
	db: Database,
	moderator: TextModerator,
	sent: Pick<Message, "id" | "body">,
): Promise<ScreeningOutcome> {
	const review = await moderator.review(sent.body);
	if (!review.flagged) {
		return ScreeningOutcome.Clear;
	}
	await flagMessage(db, sent.id, review.categories.join(CONCERN_SEPARATOR));
	return ScreeningOutcome.Flagged;
}

export interface FlaggedMessageView {
	readonly messageId: string;
	readonly body: string;
	readonly senderName: string;
	readonly listingId: string;
	readonly listingTitle: string;
	readonly concerns: MessageConcern[];
	readonly sentAt: Date;
}

export async function viewFlaggedMessages(db: Database): Promise<FlaggedMessageView[]> {
	const flagged = await listFlaggedMessages(db, FLAGGED_MESSAGES_SHOWN);
	return flagged.map(({ categories, ...message }) => ({
		...message,
		concerns: (categories ?? "").split(CONCERN_SEPARATOR).filter(isConcern),
	}));
}

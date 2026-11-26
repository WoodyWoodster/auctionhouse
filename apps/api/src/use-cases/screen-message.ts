import { type Database, listFlaggedMessages } from "@auctionhouse/db";
import { MessageConcern } from "@auctionhouse/domain";

const CONCERN_SEPARATOR = ",";
const FLAGGED_MESSAGES_SHOWN = 50;
const KNOWN_CONCERNS: readonly string[] = Object.values(MessageConcern);

function isConcern(value: string): value is MessageConcern {
	return KNOWN_CONCERNS.includes(value);
}

export interface FlaggedMessageView {
	readonly messageId: string;
	readonly body: string;
	readonly senderName: string;
	readonly listingId: string;
	readonly listingTitle: string;
	readonly concerns: MessageConcern[];
	readonly held: boolean;
	readonly sentAt: Date;
}

export async function viewFlaggedMessages(db: Database): Promise<FlaggedMessageView[]> {
	const flagged = await listFlaggedMessages(db, FLAGGED_MESSAGES_SHOWN);
	return flagged.map(({ categories, ...message }) => ({
		...message,
		concerns: (categories ?? "").split(CONCERN_SEPARATOR).filter(isConcern),
	}));
}

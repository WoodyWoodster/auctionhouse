import { type AccountStrikes, type Database, listAccountsWithStrikes, listFlaggedMessages } from "@auctionhouse/db";
import { MessageConcern, STRIKE_WINDOW_DAYS, STRIKES_BEFORE_REVIEW } from "@auctionhouse/domain";

const CONCERN_SEPARATOR = ",";
const FLAGGED_MESSAGES_SHOWN = 50;
const MS_PER_DAY = 86_400_000;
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

export function viewAccountsToReview(db: Database, now: Date): Promise<AccountStrikes[]> {
	const since = new Date(now.getTime() - STRIKE_WINDOW_DAYS * MS_PER_DAY);
	return listAccountsWithStrikes(db, since, STRIKES_BEFORE_REVIEW);
}

import { ListingStatus, SubOrderStatus } from "@auctionhouse/domain";
import { and, desc, eq, gt, inArray, isNull, or, type SQL, sql } from "drizzle-orm";
import { alias, type PgColumn } from "drizzle-orm/pg-core";
import type { Database } from "../client";
import { accountSuspension, listing, seller, session, subOrder, user } from "../schema";

export type AccountSuspension = typeof accountSuspension.$inferSelect;

export interface AccountContact {
	readonly id: string;
	readonly name: string;
	readonly email: string;
}

const contactColumns = { id: user.id, name: user.name, email: user.email };

export function hasActiveSuspension(userId: PgColumn | SQL): SQL {
	return sql`exists (
		select 1 from ${accountSuspension}
		where ${accountSuspension.userId} = ${userId} and ${accountSuspension.liftedAt} is null
	)`;
}

function hasEverBeenSuspended(userId: PgColumn | SQL): SQL {
	return sql`exists (select 1 from ${accountSuspension} where ${accountSuspension.userId} = ${userId})`;
}

function listingsOf(userId: string): SQL {
	return sql`${listing.sellerId} in (select ${seller.id} from ${seller} where ${seller.userId} = ${userId})`;
}

export async function findAccountById(db: Database, userId: string): Promise<AccountContact | undefined> {
	const rows = await db.select(contactColumns).from(user).where(eq(user.id, userId)).limit(1);
	return rows[0];
}

export async function findAccountByEmail(db: Database, email: string): Promise<AccountContact | undefined> {
	const rows = await db
		.select(contactColumns)
		.from(user)
		.where(sql`lower(${user.email}) = lower(${email})`)
		.limit(1);
	return rows[0];
}

export async function findActiveSuspension(db: Database, userId: string): Promise<AccountSuspension | undefined> {
	const rows = await db
		.select()
		.from(accountSuspension)
		.where(and(eq(accountSuspension.userId, userId), isNull(accountSuspension.liftedAt)))
		.limit(1);
	return rows[0];
}

export async function isSellerSuspended(db: Database, sellerId: string): Promise<boolean> {
	const rows = await db
		.select({ id: seller.id })
		.from(seller)
		.where(and(eq(seller.id, sellerId), hasActiveSuspension(seller.userId)))
		.limit(1);
	return rows.length === 1;
}

export interface OpenedSuspension {
	readonly suspension: AccountSuspension;
	readonly hiddenListingIds: readonly string[];
}

export async function openSuspension(
	db: Database,
	input: Pick<AccountSuspension, "userId" | "statementOfReasons" | "suspendedBy">,
): Promise<OpenedSuspension | undefined> {
	return db.transaction(async (tx) => {
		const opened = await tx.insert(accountSuspension).values(input).onConflictDoNothing().returning();
		const suspension = opened[0];
		if (!suspension) {
			return undefined;
		}
		await tx.delete(session).where(eq(session.userId, input.userId));
		const hidden = await tx
			.update(listing)
			.set({ status: ListingStatus.Suspended })
			.where(and(eq(listing.status, ListingStatus.Active), listingsOf(input.userId)))
			.returning({ id: listing.id });
		return { suspension, hiddenListingIds: hidden.map((row) => row.id) };
	});
}

export interface ClosedSuspension {
	readonly suspension: AccountSuspension;
	readonly restoredListingIds: readonly string[];
}

export async function closeSuspension(
	db: Database,
	input: { readonly userId: string; readonly liftedBy: string; readonly liftNote: string; readonly liftedAt: Date },
): Promise<ClosedSuspension | undefined> {
	return db.transaction(async (tx) => {
		const closed = await tx
			.update(accountSuspension)
			.set({ liftedBy: input.liftedBy, liftNote: input.liftNote, liftedAt: input.liftedAt })
			.where(and(eq(accountSuspension.userId, input.userId), isNull(accountSuspension.liftedAt)))
			.returning();
		const suspension = closed[0];
		if (!suspension) {
			return undefined;
		}
		const hidden = and(eq(listing.status, ListingStatus.Suspended), listingsOf(input.userId));
		await tx
			.update(listing)
			.set({ status: ListingStatus.Sold })
			.where(and(hidden, eq(listing.quantity, 0)));
		const restored = await tx
			.update(listing)
			.set({ status: ListingStatus.Active })
			.where(and(hidden, gt(listing.quantity, 0)))
			.returning({ id: listing.id });
		return { suspension, restoredListingIds: restored.map((row) => row.id) };
	});
}

export interface SuspensionRecord {
	readonly id: string;
	readonly userId: string;
	readonly statementOfReasons: string;
	readonly suspendedByName: string;
	readonly suspendedAt: Date;
	readonly liftedByName: string | null;
	readonly liftNote: string | null;
	readonly liftedAt: Date | null;
}

export async function listSuspensionsForUsers(db: Database, userIds: readonly string[]): Promise<SuspensionRecord[]> {
	if (userIds.length === 0) {
		return [];
	}
	const suspendedBy = alias(user, "suspended_by_user");
	const liftedBy = alias(user, "lifted_by_user");
	return db
		.select({
			id: accountSuspension.id,
			userId: accountSuspension.userId,
			statementOfReasons: accountSuspension.statementOfReasons,
			suspendedByName: suspendedBy.name,
			suspendedAt: accountSuspension.createdAt,
			liftedByName: liftedBy.name,
			liftNote: accountSuspension.liftNote,
			liftedAt: accountSuspension.liftedAt,
		})
		.from(accountSuspension)
		.innerJoin(suspendedBy, eq(suspendedBy.id, accountSuspension.suspendedBy))
		.leftJoin(liftedBy, eq(liftedBy.id, accountSuspension.liftedBy))
		.where(inArray(accountSuspension.userId, [...userIds]))
		.orderBy(desc(accountSuspension.createdAt));
}

export async function listSuspensionRefundsDue(db: Database, onlyUserId?: string): Promise<string[]> {
	const notYetRefunded = and(eq(subOrder.status, SubOrderStatus.Paid), hasActiveSuspension(seller.userId));
	const refundStarted = and(
		eq(subOrder.status, SubOrderStatus.Refunding),
		isNull(subOrder.shippedAt),
		hasEverBeenSuspended(seller.userId),
	);
	const rows = await db
		.select({ id: subOrder.id })
		.from(subOrder)
		.innerJoin(seller, eq(seller.id, subOrder.sellerId))
		.where(
			and(or(notYetRefunded, refundStarted), onlyUserId === undefined ? undefined : eq(seller.userId, onlyUserId)),
		);
	return rows.map((row) => row.id);
}

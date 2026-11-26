import {
	type Currency,
	debtToRecover,
	LedgerEntryType,
	SELLER_DEBT_TYPES,
	SubOrderStatus,
} from "@auctionhouse/domain";
import { and, desc, eq, gt, inArray, isNull, max, sum } from "drizzle-orm";
import type { Database } from "../client";
import { ledgerEntry, seller, subOrder } from "../schema";
import { type LedgerEntry, type NewLedgerEntry, transitionSubOrder } from "./orders";

export interface SellerDebt {
	readonly currency: Currency;
	readonly owedMinorUnits: number;
}

export interface SellerInDebt extends SellerDebt {
	readonly sellerId: string;
	readonly sellerName: string;
	readonly lastChangedAt: Date | null;
}

export interface DebtRecoveryClaim {
	readonly sellerId: string;
	readonly orderId: string;
	readonly subOrderId: string;
	readonly currency: Currency;
	readonly payoutMinorUnits: number;
	readonly ledgerId: string;
	readonly recordNothingKept: boolean;
}

const owed = sum(ledgerEntry.amountMinorUnits).mapWith(Number);
const isSellerDebt = inArray(ledgerEntry.type, [...SELLER_DEBT_TYPES]);

export async function listSellerDebts(db: Database, sellerId: string): Promise<SellerDebt[]> {
	return db
		.select({ currency: ledgerEntry.currency, owedMinorUnits: owed })
		.from(ledgerEntry)
		.innerJoin(subOrder, eq(subOrder.id, ledgerEntry.subOrderId))
		.where(and(eq(subOrder.sellerId, sellerId), isSellerDebt))
		.groupBy(ledgerEntry.currency)
		.having(gt(owed, 0))
		.orderBy(ledgerEntry.currency);
}

export async function listSellersInDebt(db: Database): Promise<SellerInDebt[]> {
	return db
		.select({
			sellerId: seller.id,
			sellerName: seller.displayName,
			currency: ledgerEntry.currency,
			owedMinorUnits: owed,
			lastChangedAt: max(ledgerEntry.createdAt),
		})
		.from(ledgerEntry)
		.innerJoin(subOrder, eq(subOrder.id, ledgerEntry.subOrderId))
		.innerJoin(seller, eq(seller.id, subOrder.sellerId))
		.where(isSellerDebt)
		.groupBy(seller.id, seller.displayName, ledgerEntry.currency)
		.having(gt(owed, 0))
		.orderBy(desc(owed), seller.displayName);
}

export async function findDebtRecovery(db: Database, ledgerId: string): Promise<number | undefined> {
	const rows = await db
		.select({ amountMinorUnits: ledgerEntry.amountMinorUnits })
		.from(ledgerEntry)
		.where(and(eq(ledgerEntry.type, LedgerEntryType.SellerDebtRecovery), eq(ledgerEntry.stripeObjectId, ledgerId)))
		.limit(1);
	const recovery = rows[0];
	return recovery ? Math.abs(recovery.amountMinorUnits) : undefined;
}

async function keepBackDebt(tx: Database, claim: DebtRecoveryClaim): Promise<number> {
	await tx.select({ id: seller.id }).from(seller).where(eq(seller.id, claim.sellerId)).for("no key update");
	const decided = await findDebtRecovery(tx, claim.ledgerId);
	if (decided !== undefined) {
		return decided;
	}
	const debts = await tx
		.select({ owedMinorUnits: owed })
		.from(ledgerEntry)
		.innerJoin(subOrder, eq(subOrder.id, ledgerEntry.subOrderId))
		.where(and(eq(subOrder.sellerId, claim.sellerId), eq(ledgerEntry.currency, claim.currency), isSellerDebt));
	const recovered = debtToRecover(claim.payoutMinorUnits, debts[0]?.owedMinorUnits ?? 0);
	if (recovered > 0 || claim.recordNothingKept) {
		await tx.insert(ledgerEntry).values({
			orderId: claim.orderId,
			subOrderId: claim.subOrderId,
			type: LedgerEntryType.SellerDebtRecovery,
			currency: claim.currency,
			amountMinorUnits: -recovered,
			stripeObjectId: claim.ledgerId,
		});
	}
	return recovered;
}

export async function recoverSellerDebt(db: Database, claim: DebtRecoveryClaim): Promise<number> {
	return db.transaction((tx) => keepBackDebt(tx, claim));
}

export async function claimPayout(db: Database, claim: DebtRecoveryClaim): Promise<number | undefined> {
	return db.transaction(async (tx) => {
		const claimed = await transitionSubOrder(tx, claim.subOrderId, SubOrderStatus.Delivered, SubOrderStatus.PayingOut);
		return claimed ? keepBackDebt(tx, claim) : undefined;
	});
}

export async function listSubOrderLedgerEntries(db: Database, subOrderId: string): Promise<LedgerEntry[]> {
	return db.select().from(ledgerEntry).where(eq(ledgerEntry.subOrderId, subOrderId));
}

export async function recordPayoutTakenBack(
	db: Database,
	subOrderId: string,
	entries: readonly NewLedgerEntry[],
): Promise<boolean> {
	return db.transaction(async (tx) => {
		const marked = await tx
			.update(subOrder)
			.set({ payoutReversedAt: new Date() })
			.where(and(eq(subOrder.id, subOrderId), isNull(subOrder.payoutReversedAt)))
			.returning({ id: subOrder.id });
		if (marked.length === 0) {
			return false;
		}
		if (entries.length > 0) {
			await tx
				.insert(ledgerEntry)
				.values([...entries])
				.onConflictDoNothing();
		}
		return true;
	});
}

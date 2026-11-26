import {
	type AccountStrikes,
	closeSuspension,
	type Database,
	findAccountByEmail,
	findAccountById,
	findAccountStrikes,
	listAccountsToReview,
	listPendingCheckouts,
	listSuspensionsForUsers,
	listUnshippedSubOrdersOfSuspendedSellers,
	openSuspension,
	type SuspensionRecord,
} from "@auctionhouse/db";
import { STRIKE_WINDOW_DAYS, STRIKES_BEFORE_REVIEW } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import { refundSubOrder } from "./fulfil-order";
import { notifyUnshippedOrderRefunded } from "./notifications";
import type { Mailer, PaymentsGateway } from "./ports";
import { abandonCheckout } from "./settle-checkout";

const MS_PER_DAY = 86_400_000;

export type StaffCheck = (userId: string) => boolean;

export interface AccountReview extends AccountStrikes {
	readonly staff: boolean;
	readonly suspension: SuspensionRecord | null;
	readonly pastSuspensions: readonly SuspensionRecord[];
}

function strikeWindowStart(now: Date): Date {
	return new Date(now.getTime() - STRIKE_WINDOW_DAYS * MS_PER_DAY);
}

async function withSuspensions(
	db: Database,
	accounts: readonly AccountStrikes[],
	isStaff: StaffCheck,
): Promise<AccountReview[]> {
	const records = await listSuspensionsForUsers(
		db,
		accounts.map((account) => account.userId),
	);
	return accounts.map((account) => {
		const own = records.filter((record) => record.userId === account.userId);
		return {
			...account,
			staff: isStaff(account.userId),
			suspension: own.find((record) => record.liftedAt === null) ?? null,
			pastSuspensions: own.filter((record) => record.liftedAt !== null),
		};
	});
}

export async function viewAccountsToReview(db: Database, now: Date, isStaff: StaffCheck): Promise<AccountReview[]> {
	const accounts = await listAccountsToReview(db, strikeWindowStart(now), STRIKES_BEFORE_REVIEW);
	return withSuspensions(db, accounts, isStaff);
}

export async function findAccountToReview(
	db: Database,
	email: string,
	now: Date,
	isStaff: StaffCheck,
): Promise<AccountReview> {
	const account = await findAccountByEmail(db, email);
	const strikes = account ? await findAccountStrikes(db, strikeWindowStart(now), account.id) : undefined;
	const [review] = await withSuspensions(db, strikes ? [strikes] : [], isStaff);
	if (!review) {
		throw new UseCaseError(UseCaseErrorCode.AccountNotFound);
	}
	return review;
}

async function cancelPendingCheckouts(
	db: Database,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	buyerId: string,
): Promise<void> {
	for (const pending of await listPendingCheckouts(db, buyerId)) {
		try {
			if (pending.stripeCheckoutSessionId) {
				await payments.expireCheckout(pending.stripeCheckoutSessionId);
			}
			await abandonCheckout(db, listings, pending.orderId);
		} catch (error) {
			console.error(
				JSON.stringify({ message: "suspended_checkout_not_cancelled", orderId: pending.orderId, error: String(error) }),
			);
		}
	}
}

export interface UnshippedRefunds {
	readonly refundedSubOrderIds: readonly string[];
	readonly failed: number;
}

export async function refundUnshippedOrdersOfSuspendedSellers(
	db: Database,
	payments: PaymentsGateway,
	onlyUserId?: string,
): Promise<UnshippedRefunds> {
	const refundedSubOrderIds: string[] = [];
	let failed = 0;
	for (const subOrderId of await listUnshippedSubOrdersOfSuspendedSellers(db, onlyUserId)) {
		try {
			await refundSubOrder(db, payments, subOrderId);
			refundedSubOrderIds.push(subOrderId);
		} catch (error) {
			failed += 1;
			console.error(JSON.stringify({ message: "suspended_seller_refund_failed", subOrderId, error: String(error) }));
		}
	}
	return { refundedSubOrderIds, failed };
}

export interface RefundSweep {
	readonly refunded: number;
	readonly failed: number;
}

export async function refundSuspendedSellerOrders(
	db: Database,
	payments: PaymentsGateway,
	mailer: Mailer | null,
	baseUrl: string,
): Promise<RefundSweep> {
	const refunds = await refundUnshippedOrdersOfSuspendedSellers(db, payments);
	if (mailer) {
		for (const subOrderId of refunds.refundedSubOrderIds) {
			await notifyUnshippedOrderRefunded(db, mailer, subOrderId, baseUrl);
		}
	}
	return { refunded: refunds.refundedSubOrderIds.length, failed: refunds.failed };
}

export interface SuspensionOutcome {
	readonly hiddenListings: number;
	readonly refundedSubOrderIds: readonly string[];
	readonly refundsPending: number;
}

export async function suspendAccount(
	db: Database,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	input: {
		readonly adminId: string;
		readonly userId: string;
		readonly statementOfReasons: string;
		readonly isStaff: StaffCheck;
	},
): Promise<SuspensionOutcome> {
	const account = await findAccountById(db, input.userId);
	if (!account) {
		throw new UseCaseError(UseCaseErrorCode.AccountNotFound);
	}
	if (input.isStaff(account.id)) {
		throw new UseCaseError(UseCaseErrorCode.StaffAccount);
	}
	const opened = await openSuspension(db, {
		userId: account.id,
		statementOfReasons: input.statementOfReasons,
		suspendedBy: input.adminId,
	});
	if (!opened) {
		throw new UseCaseError(UseCaseErrorCode.AccountAlreadySuspended);
	}
	await cancelPendingCheckouts(db, listings, payments, account.id);
	const refunds = await refundUnshippedOrdersOfSuspendedSellers(db, payments, account.id);
	return {
		hiddenListings: opened.hiddenListingIds.length,
		refundedSubOrderIds: refunds.refundedSubOrderIds,
		refundsPending: refunds.failed,
	};
}

export interface LiftOutcome {
	readonly restoredListings: number;
}

export async function liftSuspension(
	db: Database,
	input: { readonly adminId: string; readonly userId: string; readonly note: string },
	now: Date,
): Promise<LiftOutcome> {
	const closed = await closeSuspension(db, {
		userId: input.userId,
		liftedBy: input.adminId,
		liftNote: input.note,
		liftedAt: now,
	});
	if (!closed) {
		throw new UseCaseError(
			(await findAccountById(db, input.userId))
				? UseCaseErrorCode.AccountNotSuspended
				: UseCaseErrorCode.AccountNotFound,
		);
	}
	return { restoredListings: closed.restoredListingIds.length };
}

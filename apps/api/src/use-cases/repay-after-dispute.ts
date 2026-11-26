import {
	type Database,
	findSellerById,
	insertLedgerEntries,
	recoverSellerDebt,
	type SubOrderContext,
	updateSubOrder,
	withSubOrderLocked,
} from "@auctionhouse/db";
import { debtRecoveryLedgerId, DisputeStatus, LedgerEntryType, SubOrderStatus } from "@auctionhouse/domain";
import type { PaymentsGateway } from "./ports";

export function awaitsRepayment({ subOrder, order }: SubOrderContext): boolean {
	return (
		subOrder.status === SubOrderStatus.PaidOut &&
		subOrder.payoutReversedAt !== null &&
		order.fullyRefundedAt === null &&
		order.disputeStatus === DisputeStatus.Won
	);
}

type RepaymentAttempt = { readonly paid: boolean } | { readonly failure: unknown };

async function repayWhileLocked(
	tx: Database,
	payments: PaymentsGateway,
	context: SubOrderContext | undefined,
): Promise<RepaymentAttempt> {
	if (!context || !awaitsRepayment(context)) {
		return { paid: false };
	}
	const { subOrder, order } = context;
	const seller = await findSellerById(tx, subOrder.sellerId);
	if (!seller?.stripeAccountId || !order.stripeChargeId || !order.stripeDisputeId) {
		return { paid: false };
	}
	const payoutKey = `payout-after-dispute:${subOrder.id}:${order.stripeDisputeId}`;
	const keptMinorUnits = await recoverSellerDebt(tx, {
		sellerId: seller.id,
		orderId: order.id,
		subOrderId: subOrder.id,
		currency: order.currency,
		payoutMinorUnits: subOrder.sellerTransferMinorUnits,
		ledgerId: debtRecoveryLedgerId(payoutKey),
		recordNothingKept: true,
	});
	const amountMinorUnits = subOrder.sellerTransferMinorUnits - keptMinorUnits;
	let transferId: string | null = null;
	if (amountMinorUnits > 0) {
		try {
			transferId = await payments.transfer({
				stripeAccountId: seller.stripeAccountId,
				amountMinorUnits,
				currency: order.currency,
				orderId: order.id,
				chargeId: order.stripeChargeId,
				idempotencyKey: payoutKey,
			});
		} catch (failure) {
			return { failure };
		}
	}
	await updateSubOrder(tx, subOrder.id, { stripeTransferId: transferId, payoutReversedAt: null });
	if (transferId) {
		await insertLedgerEntries(tx, [
			{
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Transfer,
				currency: order.currency,
				amountMinorUnits: -amountMinorUnits,
				stripeObjectId: transferId,
			},
		]);
	}
	return { paid: true };
}

export async function payAgain(db: Database, payments: PaymentsGateway, stale: SubOrderContext): Promise<boolean> {
	const attempt = await withSubOrderLocked(db, stale.subOrder.id, (tx, context) =>
		repayWhileLocked(tx, payments, context),
	);
	if ("failure" in attempt) {
		throw attempt.failure;
	}
	return attempt.paid;
}

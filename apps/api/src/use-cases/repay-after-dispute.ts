import {
	type Database,
	findSellerById,
	insertLedgerEntries,
	recoverSellerDebt,
	type SubOrderContext,
	updateSubOrder,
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

export async function payAgain(
	db: Database,
	payments: PaymentsGateway,
	{ subOrder, order }: SubOrderContext,
): Promise<boolean> {
	const seller = await findSellerById(db, subOrder.sellerId);
	if (!seller?.stripeAccountId || !order.stripeChargeId || !order.stripeDisputeId) {
		return false;
	}
	const payoutKey = `payout-after-dispute:${subOrder.id}:${order.stripeDisputeId}`;
	const keptMinorUnits = await recoverSellerDebt(db, {
		sellerId: seller.id,
		orderId: order.id,
		subOrderId: subOrder.id,
		currency: order.currency,
		payoutMinorUnits: subOrder.sellerTransferMinorUnits,
		ledgerId: debtRecoveryLedgerId(payoutKey),
		recordNothingKept: true,
	});
	const amountMinorUnits = subOrder.sellerTransferMinorUnits - keptMinorUnits;
	const transferId =
		amountMinorUnits > 0
			? await payments.transfer({
					stripeAccountId: seller.stripeAccountId,
					amountMinorUnits,
					currency: order.currency,
					orderId: order.id,
					chargeId: order.stripeChargeId,
					idempotencyKey: payoutKey,
				})
			: null;
	await updateSubOrder(db, subOrder.id, { stripeTransferId: transferId, payoutReversedAt: null });
	if (transferId) {
		await insertLedgerEntries(db, [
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
	return true;
}

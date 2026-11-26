import {
	type Database,
	findOrderByChargeId,
	findOrderByDisputeId,
	findOrderById,
	findOrderDetails,
	findSellerById,
	insertLedgerEntries,
	markOrderFullyRefunded,
	type NewLedgerEntry,
	type Order,
	recoverSellerDebt,
	setOrderDispute,
	type SubOrder,
	sumLedger,
	updateSubOrder,
} from "@auctionhouse/db";
import { debtRecoveryLedgerId, DisputeStatus, LedgerEntryType, SubOrderStatus } from "@auctionhouse/domain";
import { enforcePayoutBlock } from "./fulfil-order";
import type { PaymentsGateway } from "./ports";

export const DisputeOutcome = {
	Recorded: "recorded",
	AlreadyClosed: "already_closed",
	UnknownCharge: "unknown_charge",
} as const;
export type DisputeOutcome = (typeof DisputeOutcome)[keyof typeof DisputeOutcome];

export const ExternalRefundOutcome = {
	Recorded: "recorded",
	AlreadyRecorded: "already_recorded",
	NeedsReview: "needs_review",
	UnknownCharge: "unknown_charge",
} as const;
export type ExternalRefundOutcome = (typeof ExternalRefundOutcome)[keyof typeof ExternalRefundOutcome];

export interface DisputeNotice {
	readonly chargeId: string;
	readonly disputeId: string;
	readonly amountMinorUnits: number;
}

const CLOSED_STATUSES: readonly DisputeStatus[] = [DisputeStatus.Won, DisputeStatus.Lost];

function isClosed(order: Order, disputeId: string): boolean {
	return (
		order.stripeDisputeId === disputeId && order.disputeStatus !== null && CLOSED_STATUSES.includes(order.disputeStatus)
	);
}

function withdrawal(order: Order, notice: DisputeNotice): NewLedgerEntry {
	return {
		orderId: order.id,
		type: LedgerEntryType.Dispute,
		currency: order.currency,
		amountMinorUnits: -notice.amountMinorUnits,
		stripeObjectId: notice.disputeId,
	};
}

async function findOrderForCharge(
	db: Database,
	payments: PaymentsGateway,
	chargeId: string,
): Promise<Order | undefined> {
	const settled = await findOrderByChargeId(db, chargeId);
	if (settled) {
		return settled;
	}
	const orderId = await payments.findOrderIdForCharge(chargeId);
	const unsettled = orderId ? await findOrderById(db, orderId) : undefined;
	return unsettled && unsettled.stripeChargeId === null ? unsettled : undefined;
}

async function enforceOnEverySubOrder(db: Database, payments: PaymentsGateway, orderId: string): Promise<void> {
	const details = await findOrderDetails(db, orderId);
	for (const subOrder of details?.subOrders ?? []) {
		await enforcePayoutBlock(db, payments, subOrder.id);
	}
}

export async function openDispute(
	db: Database,
	payments: PaymentsGateway,
	notice: DisputeNotice & { readonly fundsWithdrawn: boolean },
): Promise<DisputeOutcome> {
	const order = await findOrderForCharge(db, payments, notice.chargeId);
	if (!order) {
		return DisputeOutcome.UnknownCharge;
	}
	if (isClosed(order, notice.disputeId)) {
		return DisputeOutcome.AlreadyClosed;
	}
	const escalating = notice.fundsWithdrawn || order.disputeStatus === DisputeStatus.Open;
	await setOrderDispute(db, order.id, {
		disputeId: notice.disputeId,
		status: escalating ? DisputeStatus.Open : DisputeStatus.Inquiry,
	});
	if (notice.fundsWithdrawn) {
		await insertLedgerEntries(db, [withdrawal(order, notice)]);
	}
	await enforceOnEverySubOrder(db, payments, order.id);
	return DisputeOutcome.Recorded;
}

async function payAgain(
	db: Database,
	payments: PaymentsGateway,
	order: Order,
	subOrder: SubOrder,
	disputeId: string,
): Promise<void> {
	const seller = await findSellerById(db, subOrder.sellerId);
	if (!seller?.stripeAccountId || !order.stripeChargeId) {
		return;
	}
	const payoutKey = `payout-after-dispute:${subOrder.id}:${disputeId}`;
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
}

async function payAgainAfterWin(db: Database, payments: PaymentsGateway, order: Order, disputeId: string): Promise<void> {
	const details = await findOrderDetails(db, order.id);
	for (const subOrder of details?.subOrders ?? []) {
		if (subOrder.status === SubOrderStatus.PaidOut && subOrder.payoutReversedAt) {
			await payAgain(db, payments, order, subOrder, disputeId);
		}
	}
}

export async function closeDispute(
	db: Database,
	payments: PaymentsGateway,
	notice: DisputeNotice & { readonly won: boolean },
): Promise<DisputeOutcome> {
	const order =
		(await findOrderByDisputeId(db, notice.disputeId)) ?? (await findOrderForCharge(db, payments, notice.chargeId));
	if (!order) {
		return DisputeOutcome.UnknownCharge;
	}

	if (!notice.won) {
		await insertLedgerEntries(db, [withdrawal(order, notice)]);
		await setOrderDispute(db, order.id, { disputeId: notice.disputeId, status: DisputeStatus.Lost });
		await enforceOnEverySubOrder(db, payments, order.id);
		return DisputeOutcome.Recorded;
	}

	const withdrawn = (await sumLedger(db, order.id, LedgerEntryType.Dispute)) < 0;
	if (withdrawn) {
		await insertLedgerEntries(db, [
			{
				orderId: order.id,
				type: LedgerEntryType.Dispute,
				currency: order.currency,
				amountMinorUnits: notice.amountMinorUnits,
				stripeObjectId: `${notice.disputeId}:won`,
			},
		]);
	}
	await setOrderDispute(db, order.id, { disputeId: notice.disputeId, status: DisputeStatus.Won });
	await payAgainAfterWin(db, payments, order, notice.disputeId);
	return DisputeOutcome.Recorded;
}

export async function recordExternalRefund(
	db: Database,
	payments: PaymentsGateway,
	input: { readonly chargeId: string; readonly amountRefundedMinorUnits: number; readonly fullyRefunded: boolean },
): Promise<ExternalRefundOutcome> {
	const order = await findOrderForCharge(db, payments, input.chargeId);
	if (!order) {
		return ExternalRefundOutcome.UnknownCharge;
	}
	const recorded = -(await sumLedger(db, order.id, LedgerEntryType.Refund));
	if (recorded >= input.amountRefundedMinorUnits) {
		return ExternalRefundOutcome.AlreadyRecorded;
	}
	if (!input.fullyRefunded) {
		console.error(
			JSON.stringify({
				message: "partial_refund_made_outside_the_app",
				orderId: order.id,
				recordedMinorUnits: recorded,
				refundedMinorUnits: input.amountRefundedMinorUnits,
			}),
		);
		return ExternalRefundOutcome.NeedsReview;
	}
	await markOrderFullyRefunded(db, order.id);
	await enforceOnEverySubOrder(db, payments, order.id);
	const refunds = await payments.listRefunds(input.chargeId);
	await insertLedgerEntries(
		db,
		refunds.map((refund) => ({
			orderId: order.id,
			type: LedgerEntryType.Refund,
			currency: order.currency,
			amountMinorUnits: -refund.amountMinorUnits,
			stripeObjectId: refund.id,
		})),
	);
	return ExternalRefundOutcome.Recorded;
}

import {
	type Database,
	findOrderByChargeId,
	findOrderByDisputeId,
	findOrderDetails,
	findSellerById,
	insertLedgerEntries,
	type NewLedgerEntry,
	type Order,
	type SubOrder,
	setOrderDispute,
	sumLedger,
	transitionSubOrder,
	updateSubOrder,
} from "@auctionhouse/db";
import { canTransition, DisputeStatus, LedgerEntryType, SubOrderStatus } from "@auctionhouse/domain";
import type { PaymentsGateway } from "./ports";

export const DisputeOutcome = {
	Recorded: "recorded",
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

const OPEN_SUB_ORDER_STATUSES: readonly SubOrderStatus[] = [
	SubOrderStatus.Paid,
	SubOrderStatus.Shipped,
	SubOrderStatus.Delivered,
	SubOrderStatus.ProblemReported,
	SubOrderStatus.PaidOut,
];

async function takeBackPayout(
	db: Database,
	payments: PaymentsGateway,
	order: Order,
	subOrder: SubOrder,
	reason: string,
): Promise<NewLedgerEntry[]> {
	if (!subOrder.stripeTransferId || subOrder.payoutReversedAt) {
		return [];
	}
	const reversalId = await payments.reverseTransfer({
		transferId: subOrder.stripeTransferId,
		amountMinorUnits: subOrder.sellerTransferMinorUnits,
		idempotencyKey: `${reason}-reversal:${subOrder.id}`,
	});
	await updateSubOrder(db, subOrder.id, { payoutReversedAt: new Date() });
	return [
		{
			orderId: order.id,
			subOrderId: subOrder.id,
			type: LedgerEntryType.TransferReversal,
			currency: order.currency,
			amountMinorUnits: subOrder.sellerTransferMinorUnits,
			stripeObjectId: reversalId,
		},
	];
}

async function closeSubOrderAsRefunded(db: Database, subOrder: SubOrder): Promise<boolean> {
	if (!canTransition(subOrder.status, SubOrderStatus.Refunding)) {
		return false;
	}
	const claimed = await transitionSubOrder(db, subOrder.id, subOrder.status, SubOrderStatus.Refunding);
	return claimed && transitionSubOrder(db, subOrder.id, SubOrderStatus.Refunding, SubOrderStatus.Refunded);
}

export async function openDispute(
	db: Database,
	payments: PaymentsGateway,
	input: { readonly chargeId: string; readonly disputeId: string; readonly amountMinorUnits: number },
): Promise<DisputeOutcome> {
	const order = await findOrderByChargeId(db, input.chargeId);
	const details = order ? await findOrderDetails(db, order.id) : undefined;
	if (!order || !details) {
		return DisputeOutcome.UnknownCharge;
	}
	await setOrderDispute(db, order.id, { disputeId: input.disputeId, status: DisputeStatus.Open });

	const entries: NewLedgerEntry[] = [
		{
			orderId: order.id,
			type: LedgerEntryType.Dispute,
			currency: order.currency,
			amountMinorUnits: -input.amountMinorUnits,
			stripeObjectId: input.disputeId,
		},
	];
	for (const subOrder of details.subOrders) {
		if (subOrder.status === SubOrderStatus.PaidOut) {
			entries.push(...(await takeBackPayout(db, payments, order, subOrder, "dispute")));
		}
	}
	await insertLedgerEntries(db, entries);
	return DisputeOutcome.Recorded;
}

export async function closeDispute(
	db: Database,
	payments: PaymentsGateway,
	input: { readonly disputeId: string; readonly won: boolean; readonly amountMinorUnits: number },
): Promise<DisputeOutcome> {
	const order = await findOrderByDisputeId(db, input.disputeId);
	const details = order ? await findOrderDetails(db, order.id) : undefined;
	if (!order || !details) {
		return DisputeOutcome.UnknownCharge;
	}
	const entries: NewLedgerEntry[] = [];

	if (input.won) {
		entries.push({
			orderId: order.id,
			type: LedgerEntryType.Dispute,
			currency: order.currency,
			amountMinorUnits: input.amountMinorUnits,
			stripeObjectId: `${input.disputeId}:won`,
		});
		await setOrderDispute(db, order.id, { disputeId: input.disputeId, status: DisputeStatus.Won });
		for (const subOrder of details.subOrders) {
			if (subOrder.status !== SubOrderStatus.PaidOut || !subOrder.payoutReversedAt) {
				continue;
			}
			const seller = await findSellerById(db, subOrder.sellerId);
			if (!seller?.stripeAccountId || !order.stripeChargeId) {
				continue;
			}
			const transferId = await payments.transfer({
				stripeAccountId: seller.stripeAccountId,
				amountMinorUnits: subOrder.sellerTransferMinorUnits,
				currency: order.currency,
				orderId: order.id,
				chargeId: order.stripeChargeId,
				idempotencyKey: `payout-after-dispute:${subOrder.id}`,
			});
			await updateSubOrder(db, subOrder.id, { stripeTransferId: transferId, payoutReversedAt: null });
			entries.push({
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Transfer,
				currency: order.currency,
				amountMinorUnits: -subOrder.sellerTransferMinorUnits,
				stripeObjectId: transferId,
			});
		}
	} else {
		await setOrderDispute(db, order.id, { disputeId: input.disputeId, status: DisputeStatus.Lost });
		for (const subOrder of details.subOrders) {
			if (!OPEN_SUB_ORDER_STATUSES.includes(subOrder.status) || !(await closeSubOrderAsRefunded(db, subOrder))) {
				continue;
			}
			entries.push({
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Commission,
				currency: order.currency,
				amountMinorUnits: -subOrder.commissionMinorUnits,
				stripeObjectId: `${input.disputeId}:commission:${subOrder.id}`,
			});
		}
	}

	await insertLedgerEntries(db, entries);
	return DisputeOutcome.Recorded;
}

export async function recordExternalRefund(
	db: Database,
	payments: PaymentsGateway,
	input: { readonly chargeId: string; readonly amountRefundedMinorUnits: number; readonly fullyRefunded: boolean },
): Promise<ExternalRefundOutcome> {
	const order = await findOrderByChargeId(db, input.chargeId);
	const details = order ? await findOrderDetails(db, order.id) : undefined;
	if (!order || !details) {
		return ExternalRefundOutcome.UnknownCharge;
	}
	const recorded = -(await sumLedger(db, order.id, LedgerEntryType.Refund));
	const refundInProgress = details.subOrders.some((subOrder) => subOrder.status === SubOrderStatus.Refunding);
	if (refundInProgress || recorded >= input.amountRefundedMinorUnits) {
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

	const entries: NewLedgerEntry[] = [];
	for (const subOrder of details.subOrders) {
		if (!OPEN_SUB_ORDER_STATUSES.includes(subOrder.status)) {
			continue;
		}
		entries.push(...(await takeBackPayout(db, payments, order, subOrder, "external-refund")));
		if (!(await closeSubOrderAsRefunded(db, subOrder))) {
			continue;
		}
		entries.push(
			{
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Refund,
				currency: order.currency,
				amountMinorUnits: -(subOrder.itemsMinorUnits + subOrder.shippingMinorUnits),
				stripeObjectId: `${input.chargeId}:external-refund:${subOrder.id}`,
			},
			{
				orderId: order.id,
				subOrderId: subOrder.id,
				type: LedgerEntryType.Commission,
				currency: order.currency,
				amountMinorUnits: -subOrder.commissionMinorUnits,
				stripeObjectId: `${input.chargeId}:external-refund:${subOrder.id}:commission`,
			},
		);
	}
	await insertLedgerEntries(db, entries);
	return ExternalRefundOutcome.Recorded;
}

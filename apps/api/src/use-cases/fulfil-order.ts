import {
	claimPayout,
	type Database,
	findDebtRecovery,
	findSellerById,
	findSellerByUserId,
	findSubOrderContext,
	findSubOrderIdByTracker,
	insertLedgerEntries,
	isSellerSuspended,
	type NewLedgerEntry,
	type SubOrderContext,
	transitionSubOrder,
	updateSubOrder,
} from "@auctionhouse/db";
import {
	canTransition,
	debtRecoveryLedgerId,
	DeliverySource,
	DisputeStatus,
	LedgerEntryType,
	SubOrderStatus,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { CarrierDelivery, CarrierTracking, PaymentsGateway, PayoutScheduler } from "./ports";
import { awaitsRepayment, payAgain } from "./repay-after-dispute";
import { releaseDebtKeptForRefundedSale, takeBackPayout } from "./take-back-payout";

async function requireSubOrder(db: Database, subOrderId: string): Promise<SubOrderContext> {
	const context = await findSubOrderContext(db, subOrderId);
	if (!context) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderNotFound);
	}
	return context;
}

function requireChargeId(context: SubOrderContext): string {
	const chargeId = context.order.stripeChargeId;
	if (!chargeId) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	return chargeId;
}

async function trackWithCarrier(carrier: CarrierTracking, trackingNumber: string): Promise<string | null> {
	try {
		return await carrier.track(trackingNumber);
	} catch (error) {
		console.error(JSON.stringify({ message: "carrier_tracking_failed", error: String(error) }));
		return null;
	}
}

export async function markShipped(
	db: Database,
	scheduler: PayoutScheduler,
	carrier: CarrierTracking | null,
	input: { readonly sellerUserId: string; readonly subOrderId: string; readonly trackingNumber: string },
): Promise<void> {
	const context = await requireSubOrder(db, input.subOrderId);
	const seller = await findSellerByUserId(db, input.sellerUserId);
	if (!seller || seller.id !== context.subOrder.sellerId) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderNotFound);
	}
	if (context.subOrder.status !== SubOrderStatus.Paid) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	const moved = await transitionSubOrder(db, input.subOrderId, SubOrderStatus.Paid, SubOrderStatus.Shipped, {
		trackingNumber: input.trackingNumber,
		shippedAt: new Date(),
	});
	if (!moved) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	await scheduler.start(input.subOrderId);
	const carrierTrackerId = carrier ? await trackWithCarrier(carrier, input.trackingNumber) : null;
	if (carrierTrackerId) {
		await updateSubOrder(db, input.subOrderId, { carrierTrackerId });
	}
}

const POSTAL_CODE_PREFIX_LENGTH = 5;

function samePostalArea(a: string, b: string): boolean {
	const normalise = (code: string) => code.replace(/\s/g, "").toUpperCase().slice(0, POSTAL_CODE_PREFIX_LENGTH);
	return normalise(a) !== "" && normalise(a) === normalise(b);
}

export const CarrierDeliveryOutcome = {
	Recorded: "recorded",
	UnknownTracker: "unknown_tracker",
	NotProof: "not_proof",
} as const;
export type CarrierDeliveryOutcome = (typeof CarrierDeliveryOutcome)[keyof typeof CarrierDeliveryOutcome];

export async function recordCarrierDelivery(
	db: Database,
	scheduler: PayoutScheduler,
	delivery: CarrierDelivery,
): Promise<CarrierDeliveryOutcome> {
	const subOrderId = await findSubOrderIdByTracker(db, delivery.trackerId);
	if (!subOrderId) {
		return CarrierDeliveryOutcome.UnknownTracker;
	}
	const { subOrder, order } = await requireSubOrder(db, subOrderId);
	const afterShipping =
		delivery.deliveredAt !== null && subOrder.shippedAt !== null && delivery.deliveredAt > subOrder.shippedAt;
	const toBuyer =
		delivery.postalCode !== null &&
		order.shippingPostalCode !== null &&
		samePostalArea(delivery.postalCode, order.shippingPostalCode);
	if (!afterShipping || !toBuyer) {
		console.error(JSON.stringify({ message: "carrier_delivery_not_proof", subOrderId, afterShipping, toBuyer }));
		return CarrierDeliveryOutcome.NotProof;
	}
	await recordDelivery(db, subOrderId, DeliverySource.Carrier);
	await scheduler.notifyDelivered(subOrderId, DeliverySource.Carrier);
	return CarrierDeliveryOutcome.Recorded;
}

export async function confirmDelivery(
	db: Database,
	payments: PaymentsGateway,
	scheduler: PayoutScheduler,
	input: { readonly buyerId: string; readonly subOrderId: string },
): Promise<void> {
	const context = await requireSubOrder(db, input.subOrderId);
	if (context.order.buyerId !== input.buyerId) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderNotFound);
	}
	if (context.subOrder.status === SubOrderStatus.Shipped) {
		await transitionSubOrder(db, input.subOrderId, SubOrderStatus.Shipped, SubOrderStatus.Delivered, {
			deliveredAt: new Date(),
			deliverySource: DeliverySource.Buyer,
		});
	} else if (
		context.subOrder.status !== SubOrderStatus.Delivered &&
		context.subOrder.status !== SubOrderStatus.PayingOut
	) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	if (!(await isSellerSuspended(db, context.subOrder.sellerId))) {
		await payOutOrDefer(db, payments, input.subOrderId);
	}
	await scheduler.notifyDelivered(input.subOrderId, DeliverySource.Buyer);
}

async function payOutOrDefer(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	try {
		await payOutSubOrder(db, payments, subOrderId);
	} catch (error) {
		const payoutDeferred =
			error instanceof UseCaseError &&
			(error.code === UseCaseErrorCode.SellerNotReady || error.code === UseCaseErrorCode.OrderDisputed);
		if (!payoutDeferred) {
			throw error;
		}
	}
}

export async function recordDelivery(
	db: Database,
	subOrderId: string,
	source: Exclude<DeliverySource, typeof DeliverySource.Buyer>,
): Promise<void> {
	const { subOrder } = await requireSubOrder(db, subOrderId);
	if (subOrder.status !== SubOrderStatus.Shipped) {
		return;
	}
	await transitionSubOrder(db, subOrderId, SubOrderStatus.Shipped, SubOrderStatus.Delivered, {
		deliveredAt: new Date(),
		deliverySource: source,
	});
}

export const DuePayoutOutcome = {
	PaidOut: "paid_out",
	NotDue: "not_due",
	HeldForStaff: "held_for_staff",
} as const;
export type DuePayoutOutcome = (typeof DuePayoutOutcome)[keyof typeof DuePayoutOutcome];

async function repay(db: Database, payments: PaymentsGateway, context: SubOrderContext): Promise<DuePayoutOutcome> {
	if (await isSellerSuspended(db, context.subOrder.sellerId)) {
		return DuePayoutOutcome.HeldForStaff;
	}
	return (await payAgain(db, payments, context)) ? DuePayoutOutcome.PaidOut : DuePayoutOutcome.NotDue;
}

export async function repayAfterWonDispute(
	db: Database,
	payments: PaymentsGateway,
	subOrderId: string,
): Promise<DuePayoutOutcome> {
	const context = await requireSubOrder(db, subOrderId);
	return awaitsRepayment(context) ? repay(db, payments, context) : DuePayoutOutcome.NotDue;
}

export async function payOutIfDue(
	db: Database,
	payments: PaymentsGateway,
	subOrderId: string,
): Promise<DuePayoutOutcome> {
	const context = await requireSubOrder(db, subOrderId);
	if (awaitsRepayment(context)) {
		return repay(db, payments, context);
	}
	const { subOrder, order } = context;
	const resuming = subOrder.status === SubOrderStatus.PayingOut;
	const due = subOrder.status === SubOrderStatus.Delivered && payoutBlockOf(order) === null;
	if (!resuming && !due) {
		return DuePayoutOutcome.NotDue;
	}
	if (!resuming && (await isSellerSuspended(db, subOrder.sellerId))) {
		return DuePayoutOutcome.HeldForStaff;
	}
	await payOutSubOrder(db, payments, subOrderId);
	return DuePayoutOutcome.PaidOut;
}

export async function reportProblem(
	db: Database,
	input: { readonly buyerId: string; readonly subOrderId: string; readonly description: string },
): Promise<void> {
	const context = await requireSubOrder(db, input.subOrderId);
	if (context.order.buyerId !== input.buyerId) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderNotFound);
	}
	const { status } = context.subOrder;
	if (!canTransition(status, SubOrderStatus.ProblemReported)) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	const held = await transitionSubOrder(db, input.subOrderId, status, SubOrderStatus.ProblemReported, {
		problemReportedAt: new Date(),
		problemDescription: input.description,
	});
	if (!held) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
}

export async function releaseHeldPayout(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const context = await requireSubOrder(db, subOrderId);
	if (awaitsRepayment(context)) {
		if (!(await payAgain(db, payments, context))) {
			throw new UseCaseError(UseCaseErrorCode.SellerNotReady);
		}
		return;
	}
	const { subOrder } = context;
	if (subOrder.status === SubOrderStatus.ProblemReported) {
		const released = await transitionSubOrder(
			db,
			subOrderId,
			SubOrderStatus.ProblemReported,
			SubOrderStatus.Delivered,
			subOrder.deliveredAt ? {} : { deliveredAt: new Date() },
		);
		if (!released) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
	} else if (subOrder.status !== SubOrderStatus.Delivered && subOrder.status !== SubOrderStatus.PayingOut) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	await payOutSubOrder(db, payments, subOrderId);
}

async function claimOrResumePayout(db: Database, { subOrder, order }: SubOrderContext, payoutKey: string): Promise<number> {
	const ledgerId = debtRecoveryLedgerId(payoutKey);
	if (subOrder.status === SubOrderStatus.PayingOut) {
		return (await findDebtRecovery(db, ledgerId)) ?? 0;
	}
	const keptMinorUnits = await claimPayout(db, {
		sellerId: subOrder.sellerId,
		orderId: order.id,
		subOrderId: subOrder.id,
		currency: order.currency,
		payoutMinorUnits: subOrder.sellerTransferMinorUnits,
		ledgerId,
		recordNothingKept: false,
	});
	if (keptMinorUnits === undefined) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	return keptMinorUnits;
}

export async function payOutSubOrder(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const context = await requireSubOrder(db, subOrderId);
	const { subOrder, order } = context;
	const resuming = subOrder.status === SubOrderStatus.PayingOut;
	if (!resuming && subOrder.status !== SubOrderStatus.Delivered) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	if (!resuming && payoutBlockOf(order) !== null) {
		throw new UseCaseError(UseCaseErrorCode.OrderDisputed);
	}
	const seller = await findSellerById(db, subOrder.sellerId);
	if (!seller?.stripeAccountId || !seller.transfersActive) {
		throw new UseCaseError(UseCaseErrorCode.SellerNotReady);
	}
	const chargeId = requireChargeId(context);

	const payoutKey = `payout:${subOrder.id}`;
	const keptMinorUnits = await claimOrResumePayout(db, context, payoutKey);
	const amountMinorUnits = subOrder.sellerTransferMinorUnits - keptMinorUnits;

	const existing = resuming
		? await payments.findTransfer({ orderId: order.id, stripeAccountId: seller.stripeAccountId })
		: null;
	const transferId =
		existing ??
		(amountMinorUnits > 0
			? await payments.transfer({
					stripeAccountId: seller.stripeAccountId,
					amountMinorUnits,
					currency: order.currency,
					orderId: order.id,
					chargeId,
					idempotencyKey: payoutKey,
				})
			: null);

	const moved = await transitionSubOrder(db, subOrder.id, SubOrderStatus.PayingOut, SubOrderStatus.PaidOut, {
		stripeTransferId: transferId,
		paidOutAt: new Date(),
	});
	if (!moved) {
		const current = await requireSubOrder(db, subOrderId);
		if (current.subOrder.status !== SubOrderStatus.PaidOut || current.subOrder.stripeTransferId !== transferId) {
			throw new Error(`sub-order ${subOrder.id} has transfer ${transferId} but is ${current.subOrder.status}`);
		}
	}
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
	await enforcePayoutBlock(db, payments, subOrderId);
}

export const PayoutBlock = {
	Hold: "hold",
	Frozen: "frozen",
	Void: "void",
} as const;
export type PayoutBlock = (typeof PayoutBlock)[keyof typeof PayoutBlock];

export function payoutBlockOf(order: SubOrderContext["order"]): PayoutBlock | null {
	if (order.fullyRefundedAt !== null || order.disputeStatus === DisputeStatus.Lost) {
		return PayoutBlock.Void;
	}
	if (order.disputeStatus === DisputeStatus.Open) {
		return PayoutBlock.Frozen;
	}
	return order.disputeStatus === DisputeStatus.Inquiry ? PayoutBlock.Hold : null;
}

export async function enforcePayoutBlock(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const context = await requireSubOrder(db, subOrderId);
	const { order, subOrder } = context;
	const block = payoutBlockOf(order);
	if (block === null || block === PayoutBlock.Hold) {
		return;
	}
	const entries: NewLedgerEntry[] = [];

	await takeBackPayout(db, payments, context);

	if (block !== PayoutBlock.Void) {
		return;
	}
	const refundedByDispute = order.disputeStatus === DisputeStatus.Lost;
	const abandonedRefund = refundedByDispute && subOrder.status === SubOrderStatus.Refunding;
	const closable = abandonedRefund || canTransition(subOrder.status, SubOrderStatus.Refunding);
	if (!closable) {
		return;
	}
	const claimed =
		abandonedRefund || (await transitionSubOrder(db, subOrder.id, subOrder.status, SubOrderStatus.Refunding));
	if (!claimed || !(await transitionSubOrder(db, subOrder.id, SubOrderStatus.Refunding, SubOrderStatus.Refunded))) {
		return;
	}
	await releaseDebtKeptForRefundedSale(db, context);
	entries.push({
		orderId: order.id,
		subOrderId: subOrder.id,
		type: LedgerEntryType.Commission,
		currency: order.currency,
		amountMinorUnits: -subOrder.commissionMinorUnits,
		stripeObjectId: `void:${subOrder.id}:commission`,
	});
	await insertLedgerEntries(db, entries);
}

export async function refundSubOrder(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const before = await requireSubOrder(db, subOrderId);
	const chargeId = requireChargeId(before);
	if (before.subOrder.status !== SubOrderStatus.Refunding && payoutBlockOf(before.order) !== null) {
		throw new UseCaseError(UseCaseErrorCode.OrderDisputed);
	}
	if (before.subOrder.status !== SubOrderStatus.Refunding) {
		if (!canTransition(before.subOrder.status, SubOrderStatus.Refunding)) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
		const claimed = await transitionSubOrder(db, subOrderId, before.subOrder.status, SubOrderStatus.Refunding);
		if (!claimed) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
	}

	const refunding = await requireSubOrder(db, subOrderId);
	const { subOrder, order } = refunding;
	const gross = subOrder.itemsMinorUnits + subOrder.shippingMinorUnits;
	const entries: NewLedgerEntry[] = [];

	await takeBackPayout(db, payments, refunding);
	await releaseDebtKeptForRefundedSale(db, refunding);

	const latest = await requireSubOrder(db, subOrderId);
	if (latest.order.disputeStatus === DisputeStatus.Lost || latest.subOrder.status !== SubOrderStatus.Refunding) {
		throw new UseCaseError(UseCaseErrorCode.OrderDisputed);
	}

	const refundId = await payments.refund({
		chargeId,
		amountMinorUnits: gross,
		idempotencyKey: `refund:${subOrder.id}`,
	});
	entries.push(
		{
			orderId: order.id,
			subOrderId: subOrder.id,
			type: LedgerEntryType.Refund,
			currency: order.currency,
			amountMinorUnits: -gross,
			stripeObjectId: refundId,
		},
		{
			orderId: order.id,
			subOrderId: subOrder.id,
			type: LedgerEntryType.Commission,
			currency: order.currency,
			amountMinorUnits: -subOrder.commissionMinorUnits,
			stripeObjectId: `${refundId}:commission`,
		},
	);

	await insertLedgerEntries(db, entries);
	await transitionSubOrder(db, subOrder.id, SubOrderStatus.Refunding, SubOrderStatus.Refunded);
}

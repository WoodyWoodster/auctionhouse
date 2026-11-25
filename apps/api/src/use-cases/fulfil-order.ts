import {
	type Database,
	findSellerById,
	findSellerByUserId,
	findSubOrderContext,
	insertLedgerEntries,
	type NewLedgerEntry,
	type SubOrderContext,
	transitionSubOrder,
} from "@auctionhouse/db";
import { canTransition, LedgerEntryType, SubOrderStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { PaymentsGateway } from "./ports";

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

export async function markShipped(
	db: Database,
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
}

export async function confirmDelivery(
	db: Database,
	payments: PaymentsGateway,
	input: { readonly buyerId: string; readonly subOrderId: string },
): Promise<void> {
	const context = await requireSubOrder(db, input.subOrderId);
	if (context.order.buyerId !== input.buyerId) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderNotFound);
	}
	if (context.subOrder.status === SubOrderStatus.Shipped) {
		await transitionSubOrder(db, input.subOrderId, SubOrderStatus.Shipped, SubOrderStatus.Delivered, {
			deliveredAt: new Date(),
		});
	} else if (
		context.subOrder.status !== SubOrderStatus.Delivered &&
		context.subOrder.status !== SubOrderStatus.PayingOut
	) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	await payOutSubOrder(db, payments, input.subOrderId);
}

export async function payOutSubOrder(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const context = await requireSubOrder(db, subOrderId);
	const { subOrder, order } = context;
	const resuming = subOrder.status === SubOrderStatus.PayingOut;
	if (!resuming && subOrder.status !== SubOrderStatus.Delivered) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	const seller = await findSellerById(db, subOrder.sellerId);
	if (!seller?.stripeAccountId || !seller.transfersActive) {
		throw new UseCaseError(UseCaseErrorCode.SellerNotReady);
	}
	const chargeId = requireChargeId(context);

	if (!resuming) {
		const claimed = await transitionSubOrder(db, subOrder.id, SubOrderStatus.Delivered, SubOrderStatus.PayingOut);
		if (!claimed) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
	}

	const existing = resuming
		? await payments.findTransfer({ orderId: order.id, stripeAccountId: seller.stripeAccountId })
		: null;
	const transferId =
		existing ??
		(await payments.transfer({
			stripeAccountId: seller.stripeAccountId,
			amountMinorUnits: subOrder.sellerTransferMinorUnits,
			currency: order.currency,
			orderId: order.id,
			chargeId,
			idempotencyKey: `payout:${subOrder.id}`,
		}));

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
	await insertLedgerEntries(db, [
		{
			orderId: order.id,
			subOrderId: subOrder.id,
			type: LedgerEntryType.Transfer,
			currency: order.currency,
			amountMinorUnits: -subOrder.sellerTransferMinorUnits,
			stripeObjectId: transferId,
		},
	]);
}

export async function refundSubOrder(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const before = await requireSubOrder(db, subOrderId);
	const chargeId = requireChargeId(before);
	if (before.subOrder.status !== SubOrderStatus.Refunding) {
		if (!canTransition(before.subOrder.status, SubOrderStatus.Refunding)) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
		const claimed = await transitionSubOrder(db, subOrderId, before.subOrder.status, SubOrderStatus.Refunding);
		if (!claimed) {
			throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
		}
	}

	const { subOrder, order } = await requireSubOrder(db, subOrderId);
	const gross = subOrder.itemsMinorUnits + subOrder.shippingMinorUnits;
	const entries: NewLedgerEntry[] = [];

	if (subOrder.stripeTransferId) {
		const reversalId = await payments.reverseTransfer({
			transferId: subOrder.stripeTransferId,
			amountMinorUnits: subOrder.sellerTransferMinorUnits,
			idempotencyKey: `reversal:${subOrder.id}`,
		});
		entries.push({
			orderId: order.id,
			subOrderId: subOrder.id,
			type: LedgerEntryType.TransferReversal,
			currency: order.currency,
			amountMinorUnits: subOrder.sellerTransferMinorUnits,
			stripeObjectId: reversalId,
		});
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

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
	} else if (context.subOrder.status !== SubOrderStatus.Delivered) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	await payOutSubOrder(db, payments, input.subOrderId);
}

export async function payOutSubOrder(db: Database, payments: PaymentsGateway, subOrderId: string): Promise<void> {
	const context = await requireSubOrder(db, subOrderId);
	const { subOrder, order } = context;
	if (subOrder.status !== SubOrderStatus.Delivered) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	const seller = await findSellerById(db, subOrder.sellerId);
	if (!seller?.stripeAccountId || !seller.transfersActive) {
		throw new UseCaseError(UseCaseErrorCode.SellerNotReady);
	}

	const transferId = await payments.transfer({
		stripeAccountId: seller.stripeAccountId,
		amountMinorUnits: subOrder.sellerTransferMinorUnits,
		currency: order.currency,
		orderId: order.id,
		chargeId: requireChargeId(context),
		idempotencyKey: `payout:${subOrder.id}`,
	});
	const moved = await transitionSubOrder(db, subOrder.id, SubOrderStatus.Delivered, SubOrderStatus.PaidOut, {
		stripeTransferId: transferId,
		paidOutAt: new Date(),
	});
	if (!moved) {
		return;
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
	const context = await requireSubOrder(db, subOrderId);
	const { subOrder, order } = context;
	if (!canTransition(subOrder.status, SubOrderStatus.Refunded)) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	const gross = subOrder.itemsMinorUnits + subOrder.shippingMinorUnits;

	const refundId = await payments.refund({
		chargeId: requireChargeId(context),
		amountMinorUnits: gross,
		idempotencyKey: `refund:${subOrder.id}`,
	});
	const entries: NewLedgerEntry[] = [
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
	];
	if (subOrder.status === SubOrderStatus.PaidOut && subOrder.stripeTransferId) {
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

	const moved = await transitionSubOrder(db, subOrder.id, subOrder.status, SubOrderStatus.Refunded);
	if (!moved) {
		throw new UseCaseError(UseCaseErrorCode.SubOrderWrongState);
	}
	await insertLedgerEntries(db, entries);
}

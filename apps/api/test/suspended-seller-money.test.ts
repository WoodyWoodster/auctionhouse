import { findSubOrderContext, type HeldSubOrder, markOrderFullyRefunded, withDatabase } from "@auctionhouse/db";
import { HeldPayoutReason, LedgerEntryType, SubOrderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import {
	liftSuspension,
	refundUnshippedOrdersOfSuspendedSellers,
	suspendAccount,
} from "../src/use-cases/account-suspension";
import { UseCaseErrorCode } from "../src/use-cases/errors";
import { confirmDelivery, DuePayoutOutcome, payOutIfDue, releaseHeldPayout } from "../src/use-cases/fulfil-order";
import { viewHeldPayouts } from "../src/use-cases/held-payouts";
import { payDueSubOrders } from "../src/use-cases/pay-due-sub-orders";
import { payAgain } from "../src/use-cases/repay-after-dispute";
import {
	amounts,
	chargeback,
	newPayableSeller,
	newUser,
	openShop,
	owing,
	type Sale,
	settleDispute,
	SHARE,
	type Shop,
	transfersFor,
} from "./shop-sales";

const REASON = "Repeatedly listed counterfeit goods after two warnings from staff.";
const LIFT_NOTE = "Seller sent proof of authenticity for every item.";
const DEBT = 1000;
const LARGE_PRICE = 9000;

interface Staff {
	suspend(): ReturnType<typeof suspendAccount>;
	lift(): ReturnType<typeof liftSuspension>;
}

function withShop(run: (shop: Shop, staff: Staff) => Promise<void>): Promise<void> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const shop = openShop(db, await newPayableSeller(db));
		const staffId = await newUser(db);
		await run(shop, {
			suspend: () =>
				suspendAccount(db, env.LISTING, shop.payments, {
					adminId: staffId,
					userId: shop.sellerUserId,
					statementOfReasons: REASON,
					isStaff: () => false,
				}),
			lift: () => liftSuspension(db, { adminId: staffId, userId: shop.sellerUserId, note: LIFT_NOTE }, new Date()),
		});
	});
}

async function paidThenWonBack(shop: Shop, staff: Staff): Promise<Sale> {
	const sale = await shop.sell();
	await shop.deliver(sale);
	await staff.suspend();
	await chargeback(shop, sale);
	await settleDispute(shop, sale, true);
	return sale;
}

function hourlySweep(shop: Shop) {
	return payDueSubOrders(shop.db, shop.payments, new Date());
}

async function heldPayout(shop: Shop, sale: Sale): Promise<HeldSubOrder | undefined> {
	return (await viewHeldPayouts(shop.db, new Date())).find((payout) => payout.subOrderId === sale.subOrderId);
}

async function sortedAmounts(shop: Shop, sale: Sale, type: LedgerEntryType): Promise<number[]> {
	return (await amounts(shop, sale, type)).sort((a, b) => a - b);
}

function settledShare(sale: Sale): number {
	return sale.totalMinorUnits + sale.commissionMinorUnits - sale.shareMinorUnits;
}

describe("a payout owed again to a suspended seller after a dispute is won", () => {
	it("is held for staff instead of being sent, however often the notice arrives", async () => {
		await withShop(async (shop, staff) => {
			const sale = await paidThenWonBack(shop, staff);

			await settleDispute(shop, sale, true);
			expect(await payOutIfDue(shop.db, shop.payments, sale.subOrderId)).toBe(DuePayoutOutcome.HeldForStaff);
			await hourlySweep(shop);

			expect(transfersFor(shop, sale)).toEqual([SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.TransferReversal)).toEqual([SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([]);
			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
			expect(await heldPayout(shop, sale)).toMatchObject({
				reason: HeldPayoutReason.SellerSuspended,
				amountMinorUnits: sale.totalMinorUnits,
			});
		});
	});

	it("is not sent on a stale view of the order once the order has been refunded", async () => {
		await withShop(async (shop, staff) => {
			const sale = await paidThenWonBack(shop, staff);
			const staleView = await findSubOrderContext(shop.db, sale.subOrderId);
			if (!staleView) throw new Error("sale was not created");
			const sentBefore = transfersFor(shop, sale).length;

			await markOrderFullyRefunded(shop.db, sale.orderId);

			expect(await payAgain(shop.db, shop.payments, staleView)).toBe(false);
			expect(transfersFor(shop, sale)).toHaveLength(sentBefore);
		});
	});

	it("keeps the amount it decided to send when the transfer fails, so the retry sends the same", async () => {
		await withShop(async (shop, staff) => {
			const sale = await paidThenWonBack(shop, staff);
			const view = await findSubOrderContext(shop.db, sale.subOrderId);
			if (!view) throw new Error("sale was not created");
			const sentBefore = transfersFor(shop, sale).length;
			shop.payments.failNextTransfer = true;

			await expect(payAgain(shop.db, shop.payments, view)).rejects.toThrow();
			expect(await payAgain(shop.db, shop.payments, view)).toBe(true);

			expect(transfersFor(shop, sale).slice(sentBefore)).toEqual([sale.shareMinorUnits]);
			expect(await payAgain(shop.db, shop.payments, view)).toBe(false);
		});
	});

	it("is paid once, less what the seller owes, when the suspension is lifted", async () => {
		await withShop(async (shop, staff) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			await owing(shop, DEBT);
			await staff.suspend();
			await chargeback(shop, sale);
			await settleDispute(shop, sale, true);
			expect(await shop.owed()).toBe(DEBT);
			expect(transfersFor(shop, sale)).toEqual([SHARE]);

			await staff.lift();
			expect(await heldPayout(shop, sale)).toBeUndefined();
			await hourlySweep(shop);
			await hourlySweep(shop);

			expect(await sortedAmounts(shop, sale, LedgerEntryType.Transfer)).toEqual([-SHARE, DEBT - SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([-DEBT]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.ledgerTotal(sale)).toBe(settledShare(sale));
			expect(await payOutIfDue(shop.db, shop.payments, sale.subOrderId)).toBe(DuePayoutOutcome.NotDue);
		});
	});

	it("is not paid a second time when the notice is redelivered after the suspension is lifted", async () => {
		await withShop(async (shop, staff) => {
			const sale = await paidThenWonBack(shop, staff);
			await staff.lift();

			await settleDispute(shop, sale, true);
			await settleDispute(shop, sale, true);
			await hourlySweep(shop);

			expect(await amounts(shop, sale, LedgerEntryType.Transfer)).toEqual([-SHARE, -SHARE]);
			expect(transfersFor(shop, sale).length).toBeLessThanOrEqual(2);
			expect(await shop.ledgerTotal(sale)).toBe(settledShare(sale));
			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
		});
	});

	it("is sent once when staff release it while the seller is still suspended", async () => {
		await withShop(async (shop, staff) => {
			const sale = await paidThenWonBack(shop, staff);

			await releaseHeldPayout(shop.db, shop.payments, sale.subOrderId);

			expect(transfersFor(shop, sale)).toEqual([SHARE, SHARE]);
			expect(await heldPayout(shop, sale)).toBeUndefined();
			await expect(releaseHeldPayout(shop.db, shop.payments, sale.subOrderId)).rejects.toMatchObject({
				code: UseCaseErrorCode.SubOrderWrongState,
			});
			await settleDispute(shop, sale, true);
			await staff.lift();
			await hourlySweep(shop);
			expect(transfersFor(shop, sale)).toEqual([SHARE, SHARE]);
			expect(await shop.ledgerTotal(sale)).toBe(settledShare(sale));
		});
	});
});

describe("a suspended seller who owes money", () => {
	it("has payouts held with the debt untouched, then repays it from the first payout after the suspension is lifted", async () => {
		await withShop(async (shop, staff) => {
			await owing(shop, DEBT);
			const sale = await shop.sell();
			await shop.ship(sale);
			await staff.suspend();

			await confirmDelivery(shop.db, shop.payments, shop.scheduler, { buyerId: sale.buyerId, subOrderId: sale.subOrderId });
			await hourlySweep(shop);

			expect(await shop.status(sale)).toBe(SubOrderStatus.Delivered);
			expect(transfersFor(shop, sale)).toEqual([]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([]);
			expect(await shop.owed()).toBe(DEBT);
			expect(await heldPayout(shop, sale)).toMatchObject({ reason: HeldPayoutReason.SellerSuspended });

			await staff.lift();
			await hourlySweep(shop);

			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
			expect(await amounts(shop, sale, LedgerEntryType.Transfer)).toEqual([DEBT - SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([-DEBT]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.ledgerTotal(sale)).toBe(settledShare(sale));
		});
	});

	it("keeps the whole of a held payout that staff release when the debt is larger", async () => {
		await withShop(async (shop, staff) => {
			const sale = await shop.sell();
			await shop.ship(sale);
			const lost = await shop.sell({ priceMinorUnits: LARGE_PRICE });
			await shop.deliver(lost);
			shop.payments.reversibleMinorUnits = 0;
			await chargeback(shop, lost);
			await settleDispute(shop, lost, false);
			await staff.suspend();
			await confirmDelivery(shop.db, shop.payments, shop.scheduler, { buyerId: sale.buyerId, subOrderId: sale.subOrderId });
			expect(await shop.owed()).toBe(lost.shareMinorUnits);

			await releaseHeldPayout(shop.db, shop.payments, sale.subOrderId);

			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
			expect(transfersFor(shop, sale)).toEqual([]);
			expect(await shop.owed()).toBe(lost.shareMinorUnits - SHARE);
		});
	});

	it("owes once for a payout that could not be taken back, while the suspension refunds what was not shipped", async () => {
		await withShop(async (shop, staff) => {
			const paid = await shop.sell();
			await shop.deliver(paid);
			const unshipped = await shop.sell();
			shop.payments.reversibleMinorUnits = 0;
			shop.payments.failNextRefund = true;

			const outcome = await staff.suspend();
			expect(outcome).toMatchObject({ refundedSubOrderIds: [], refundsPending: 1 });
			await chargeback(shop, paid);
			await settleDispute(shop, paid, false);
			await refundUnshippedOrdersOfSuspendedSellers(shop.db, shop.payments, shop.sellerUserId);
			await refundUnshippedOrdersOfSuspendedSellers(shop.db, shop.payments, shop.sellerUserId);
			await settleDispute(shop, paid, false);
			await hourlySweep(shop);

			expect(await shop.status(unshipped)).toBe(SubOrderStatus.Refunded);
			expect(await amounts(shop, unshipped, LedgerEntryType.Refund)).toEqual([-unshipped.totalMinorUnits]);
			expect(await amounts(shop, unshipped, LedgerEntryType.SellerDebt)).toEqual([]);
			expect(await shop.ledgerTotal(unshipped)).toBe(0);
			expect(await amounts(shop, paid, LedgerEntryType.SellerDebt)).toEqual([SHARE]);
			expect(await shop.ledgerTotal(paid)).toBe(0);
			expect(await shop.owed()).toBe(SHARE);
		});
	});
});

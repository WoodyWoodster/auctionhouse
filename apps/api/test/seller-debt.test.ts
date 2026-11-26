import { attachStripeAccount, listSellersInDebt, setTransfersActive, withDatabase } from "@auctionhouse/db";
import { Currency, DeliverySource, LedgerEntryType, SELLER_DEBT_TYPES, SubOrderStatus, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { closeDispute, ExternalRefundOutcome, openDispute, recordExternalRefund } from "../src/use-cases/disputes";
import { DuePayoutOutcome, payOutIfDue, payOutSubOrder, recordDelivery, refundSubOrder } from "../src/use-cases/fulfil-order";
import { payDueSubOrders } from "../src/use-cases/pay-due-sub-orders";
import { reconcileLedger } from "../src/use-cases/reconcile-ledger";
import { signUp, type TestClient } from "./helpers";
import { newPayableSeller, openShop, type Sale, type Shop } from "./shop-sales";

const SHARE = 3534;
const LARGE_PRICE = 9000;
const DAY = 86_400_000;

function withShop(run: (shop: Shop) => Promise<void>): Promise<void> {
	return withDatabase(env.DB.connectionString, async (db) => run(openShop(db, await newPayableSeller(db))));
}

function notice(sale: Sale) {
	return { chargeId: sale.chargeId, disputeId: `dp_fake_${sale.orderId}`, amountMinorUnits: sale.totalMinorUnits };
}

function chargeback(shop: Shop, sale: Sale) {
	return openDispute(shop.db, shop.payments, { ...notice(sale), fundsWithdrawn: true });
}

function settleDispute(shop: Shop, sale: Sale, won: boolean) {
	return closeDispute(shop.db, shop.payments, { ...notice(sale), won });
}

function transfersFor(shop: Shop, sale: Sale): number[] {
	return shop.payments.transfers
		.filter((transfer) => transfer.orderId === sale.orderId)
		.map((transfer) => transfer.amountMinorUnits);
}

async function amounts(shop: Shop, sale: Sale, type: LedgerEntryType): Promise<number[]> {
	return (await shop.ledger(sale, type)).map((entry) => entry.amountMinorUnits);
}

async function owing(shop: Shop, owedMinorUnits = SHARE): Promise<Sale> {
	const sale = await shop.sell();
	await shop.deliver(sale);
	shop.payments.reversibleMinorUnits = SHARE - owedMinorUnits;
	await refundSubOrder(shop.db, shop.payments, sale.subOrderId);
	shop.payments.reversibleMinorUnits = null;
	return sale;
}

async function awaitingPayout(shop: Shop, sale: Sale): Promise<void> {
	await shop.ship(sale);
	await recordDelivery(shop.db, sale.subOrderId, DeliverySource.Carrier);
}

describe("money a seller owes after a payout could not be taken back", () => {
	it("is recorded once when a lost dispute finds nothing to take back, however often the notices arrive", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 0;

			await chargeback(shop, sale);
			await chargeback(shop, sale);
			await settleDispute(shop, sale, false);
			await settleDispute(shop, sale, false);

			expect(await shop.owed()).toBe(SHARE);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebt)).toEqual([SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.TransferReversal)).toEqual([]);
			expect(shop.payments.reversals).toHaveLength(1);
			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunded);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("covers only the part of a refunded payout that could not be taken back", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 1000;

			await refundSubOrder(shop.db, shop.payments, sale.subOrderId);

			expect(await amounts(shop, sale, LedgerEntryType.TransferReversal)).toEqual([1000]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebt)).toEqual([SHARE - 1000]);
			expect(await shop.owed()).toBe(SHARE - 1000);
			expect(shop.payments.refunds.map((refund) => refund.amountMinorUnits)).toEqual([sale.totalMinorUnits]);
			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunded);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("is recorded once when the refund itself fails and is tried again", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 0;
			shop.payments.failNextRefund = true;

			await expect(refundSubOrder(shop.db, shop.payments, sale.subOrderId)).rejects.toThrow("payment provider unavailable");
			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunding);
			await refundSubOrder(shop.db, shop.payments, sale.subOrderId);

			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunded);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebt)).toEqual([SHARE]);
			expect(shop.payments.reversals).toHaveLength(1);
			expect(await shop.owed()).toBe(SHARE);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("is recorded once for a refund made in the payment dashboard, however often the notice arrives", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 0;
			shop.payments.dashboardRefunds = [{ id: `re_dashboard_${sale.orderId}`, amountMinorUnits: sale.totalMinorUnits }];
			const refund = { chargeId: sale.chargeId, amountRefundedMinorUnits: sale.totalMinorUnits, fullyRefunded: true };

			expect(await recordExternalRefund(shop.db, shop.payments, refund)).toBe(ExternalRefundOutcome.Recorded);
			expect(await recordExternalRefund(shop.db, shop.payments, refund)).toBe(ExternalRefundOutcome.AlreadyRecorded);

			expect(await shop.owed()).toBe(SHARE);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebt)).toEqual([SHARE]);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("is never recorded when the payout comes back in full, or when an inquiry closes without a chargeback", async () => {
		await withShop(async (shop) => {
			const refunded = await shop.sell();
			await shop.deliver(refunded);
			await refundSubOrder(shop.db, shop.payments, refunded.subOrderId);

			const queried = await shop.sell();
			await shop.deliver(queried);
			shop.payments.reversibleMinorUnits = 0;
			await openDispute(shop.db, shop.payments, { ...notice(queried), fundsWithdrawn: false });
			await settleDispute(shop, queried, true);

			expect(await shop.owed()).toBe(0);
			expect(await amounts(shop, refunded, LedgerEntryType.TransferReversal)).toEqual([SHARE]);
			expect(await amounts(shop, refunded, LedgerEntryType.SellerDebt)).toEqual([]);
			expect(await amounts(shop, queried, LedgerEntryType.SellerDebt)).toEqual([]);
			expect(transfersFor(shop, queried)).toEqual([SHARE]);
		});
	});
});

describe("payouts to a seller who owes money", () => {
	it("pay the next sale less by exactly what is owed, then pay later sales in full", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const next = await shop.sell({ priceMinorUnits: LARGE_PRICE });
			await shop.deliver(next);

			expect(transfersFor(shop, next)).toEqual([next.shareMinorUnits - SHARE]);
			expect(await amounts(shop, next, LedgerEntryType.Transfer)).toEqual([SHARE - next.shareMinorUnits]);
			expect(await amounts(shop, next, LedgerEntryType.SellerDebtRecovery)).toEqual([-SHARE]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.status(next)).toBe(SubOrderStatus.PaidOut);
			expect(await shop.ledgerTotal(next)).toBe(next.totalMinorUnits + next.commissionMinorUnits - next.shareMinorUnits);

			const later = await shop.sell();
			await shop.deliver(later);
			expect(transfersFor(shop, later)).toEqual([SHARE]);
			expect(await amounts(shop, later, LedgerEntryType.SellerDebtRecovery)).toEqual([]);
		});
	});

	it("carry a debt larger than one payout across several, sending nothing until it is repaid", async () => {
		await withShop(async (shop) => {
			const disputed = await shop.sell({ priceMinorUnits: LARGE_PRICE });
			await shop.deliver(disputed);
			shop.payments.reversibleMinorUnits = 0;
			await chargeback(shop, disputed);
			await settleDispute(shop, disputed, false);
			shop.payments.reversibleMinorUnits = null;
			const debt = disputed.shareMinorUnits;
			expect(debt).toBeGreaterThan(2 * SHARE);
			expect(debt).toBeLessThan(3 * SHARE);

			const first = await shop.sell();
			await shop.deliver(first);
			expect(transfersFor(shop, first)).toEqual([]);
			expect(await shop.status(first)).toBe(SubOrderStatus.PaidOut);
			expect(await shop.owed()).toBe(debt - SHARE);

			const second = await shop.sell();
			await shop.deliver(second);
			expect(transfersFor(shop, second)).toEqual([]);
			expect(await shop.owed()).toBe(debt - 2 * SHARE);

			const third = await shop.sell();
			await shop.deliver(third);
			expect(transfersFor(shop, third)).toEqual([3 * SHARE - debt]);
			expect(await shop.owed()).toBe(0);

			const fourth = await shop.sell();
			await shop.deliver(fourth);
			expect(transfersFor(shop, fourth)).toEqual([SHARE]);
		});
	});

	it("are unchanged when the seller owes nothing", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);

			expect(transfersFor(shop, sale)).toEqual([SHARE]);
			expect((await shop.ledger(sale)).map((entry) => entry.type).sort()).toEqual([
				LedgerEntryType.Charge,
				LedgerEntryType.Commission,
				LedgerEntryType.Transfer,
			]);
			expect(await shop.ledgerTotal(sale)).toBe(sale.totalMinorUnits + sale.commissionMinorUnits - SHARE);
		});
	});

	it("keep the debt from the hourly sweep's payouts too", async () => {
		await withShop(async (shop) => {
			await owing(shop, 1000);
			const sale = await shop.sell();
			await awaitingPayout(shop, sale);

			await payDueSubOrders(shop.db, shop.payments, new Date(Date.now() + 4 * DAY));

			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
			expect(transfersFor(shop, sale)).toEqual([SHARE - 1000]);
			expect(await shop.owed()).toBe(0);
		});
	});

	it("send the same reduced amount once when the transfer's outcome was lost and the payout is retried", async () => {
		await withShop(async (shop) => {
			await owing(shop, 1000);
			const sale = await shop.sell();
			await awaitingPayout(shop, sale);
			shop.payments.loseNextTransferResponse = true;

			await expect(payOutSubOrder(shop.db, shop.payments, sale.subOrderId)).rejects.toThrow("connection lost");
			expect(await shop.status(sale)).toBe(SubOrderStatus.PayingOut);
			expect(await payOutIfDue(shop.db, shop.payments, sale.subOrderId)).toBe(DuePayoutOutcome.PaidOut);
			expect(await payOutIfDue(shop.db, shop.payments, sale.subOrderId)).toBe(DuePayoutOutcome.NotDue);

			expect(transfersFor(shop, sale)).toEqual([SHARE - 1000]);
			expect(await amounts(shop, sale, LedgerEntryType.Transfer)).toEqual([1000 - SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([-1000]);
			expect(await shop.owed()).toBe(0);
		});
	});

	it("keep the debt once when the payment provider was down and the payout is retried", async () => {
		await withShop(async (shop) => {
			await owing(shop, 1000);
			const sale = await shop.sell();
			await awaitingPayout(shop, sale);
			shop.payments.failNextTransfer = true;

			await expect(payOutSubOrder(shop.db, shop.payments, sale.subOrderId)).rejects.toThrow("payment provider unavailable");
			expect(transfersFor(shop, sale)).toEqual([]);
			await payOutIfDue(shop.db, shop.payments, sale.subOrderId);

			expect(transfersFor(shop, sale)).toEqual([SHARE - 1000]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([-1000]);
			expect(await shop.owed()).toBe(0);
		});
	});

	it("leave a payout that was already under way alone when a debt appears, and take it from the next one", async () => {
		await withShop(async (shop) => {
			const underWay = await shop.sell();
			await awaitingPayout(shop, underWay);
			shop.payments.loseNextTransferResponse = true;
			await expect(payOutSubOrder(shop.db, shop.payments, underWay.subOrderId)).rejects.toThrow("connection lost");

			await owing(shop, 1000);
			await payOutIfDue(shop.db, shop.payments, underWay.subOrderId);

			expect(transfersFor(shop, underWay)).toEqual([SHARE]);
			expect(await amounts(shop, underWay, LedgerEntryType.Transfer)).toEqual([-SHARE]);
			expect(await shop.owed()).toBe(1000);

			const next = await shop.sell();
			await shop.deliver(next);
			expect(transfersFor(shop, next)).toEqual([SHARE - 1000]);
			expect(await shop.owed()).toBe(0);
		});
	});

	it("never keep more than is owed when two payouts for the seller run at once", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const sales = [await shop.sell(), await shop.sell()];
			for (const sale of sales) {
				await awaitingPayout(shop, sale);
			}

			await Promise.all(
				sales.map((sale) =>
					withDatabase(env.DB.connectionString, (db) => payOutSubOrder(db, shop.payments, sale.subOrderId)),
				),
			);

			const sent = sales.flatMap((sale) => transfersFor(shop, sale));
			expect(sent).toEqual([SHARE]);
			expect(await shop.owed()).toBe(0);
		});
	});

	it("do not take a debt in one currency out of a payout in another", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const sterling = await shop.sell({ currency: Currency.GBP });
			await shop.deliver(sterling);

			expect(transfersFor(shop, sterling)).toEqual([sterling.shareMinorUnits]);
			expect(await shop.owed(Currency.USD)).toBe(SHARE);
			expect(await shop.owed(Currency.GBP)).toBe(0);
		});
	});

	it("are still blocked while the order is disputed, whatever the seller owes", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const sale = await shop.sell();
			await awaitingPayout(shop, sale);
			await chargeback(shop, sale);

			expect(await payOutIfDue(shop.db, shop.payments, sale.subOrderId)).toBe(DuePayoutOutcome.NotDue);
			expect(await shop.status(sale)).toBe(SubOrderStatus.Delivered);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).toEqual([]);
			expect(await shop.owed()).toBe(SHARE);
		});
	});
});

describe("a payout taken back and later given back", () => {
	it("leaves no debt when a dispute is won after nothing could be taken back, and sends no second payout", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 0;
			await chargeback(shop, sale);
			expect(await shop.owed()).toBe(SHARE);

			await settleDispute(shop, sale, true);
			await settleDispute(shop, sale, true);

			expect(await shop.owed()).toBe(0);
			expect(transfersFor(shop, sale)).toEqual([SHARE]);
			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
			expect(await shop.ledgerTotal(sale)).toBe(sale.totalMinorUnits + sale.commissionMinorUnits - SHARE);
		});
	});

	it("sends back only what was actually taken when a dispute is won after a partial take-back", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			shop.payments.reversibleMinorUnits = 1000;
			await chargeback(shop, sale);
			expect(await shop.owed()).toBe(SHARE - 1000);

			await settleDispute(shop, sale, true);

			expect(transfersFor(shop, sale)).toEqual([SHARE, 1000]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.ledgerTotal(sale)).toBe(sale.totalMinorUnits + sale.commissionMinorUnits - SHARE);
		});
	});

	it("pays the seller again in full when a dispute is won and they owe nothing", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			await chargeback(shop, sale);
			await settleDispute(shop, sale, true);

			expect(transfersFor(shop, sale)).toEqual([SHARE, SHARE]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.ledgerTotal(sale)).toBe(sale.totalMinorUnits + sale.commissionMinorUnits - SHARE);
		});
	});

	it("decides once what a won dispute's repayment keeps, even if the seller comes to owe money before it is retried", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			await chargeback(shop, sale);
			shop.payments.loseNextTransferResponse = true;
			await expect(settleDispute(shop, sale, true)).rejects.toThrow("connection lost");

			await owing(shop, 1000);
			await settleDispute(shop, sale, true);

			expect(transfersFor(shop, sale)).toEqual([SHARE, SHARE]);
			expect(await amounts(shop, sale, LedgerEntryType.Transfer)).toEqual([-SHARE, -SHARE]);
			expect(await shop.owed()).toBe(1000);
			expect(await shop.status(sale)).toBe(SubOrderStatus.PaidOut);
		});
	});

	it("still owes the debt a won dispute's repayment was keeping when that repayment fails and the sale is refunded first", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			await owing(shop, 1000);
			await chargeback(shop, sale);
			shop.payments.failNextTransfer = true;
			await expect(settleDispute(shop, sale, true)).rejects.toThrow("payment provider unavailable");
			expect(await shop.owed()).toBe(0);

			await refundSubOrder(shop.db, shop.payments, sale.subOrderId);
			await settleDispute(shop, sale, true);

			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunded);
			expect(transfersFor(shop, sale)).toEqual([SHARE]);
			expect((await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).sort()).toEqual([-1000, 1000]);
			expect(await shop.owed()).toBe(1000);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("still owes the debt a won dispute's repayment was keeping when the sale is refunded in the payment dashboard first", async () => {
		await withShop(async (shop) => {
			const sale = await shop.sell();
			await shop.deliver(sale);
			await owing(shop, 1000);
			await chargeback(shop, sale);
			shop.payments.failNextTransfer = true;
			await expect(settleDispute(shop, sale, true)).rejects.toThrow("payment provider unavailable");
			shop.payments.dashboardRefunds = [{ id: `re_dashboard_${sale.orderId}`, amountMinorUnits: sale.totalMinorUnits }];
			const refund = { chargeId: sale.chargeId, amountRefundedMinorUnits: sale.totalMinorUnits, fullyRefunded: true };

			expect(await recordExternalRefund(shop.db, shop.payments, refund)).toBe(ExternalRefundOutcome.Recorded);
			await recordExternalRefund(shop.db, shop.payments, refund);
			await settleDispute(shop, sale, true);

			expect(await shop.status(sale)).toBe(SubOrderStatus.Refunded);
			expect(transfersFor(shop, sale)).toEqual([SHARE]);
			expect(await shop.owed()).toBe(1000);
		});
	});

	it("makes the seller owe again what a refunded sale's payout had repaid", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const sale = await shop.sell({ priceMinorUnits: LARGE_PRICE });
			await shop.deliver(sale);
			const sent = sale.shareMinorUnits - SHARE;
			expect(await shop.owed()).toBe(0);

			await refundSubOrder(shop.db, shop.payments, sale.subOrderId);

			expect(shop.payments.reversals.at(-1)?.amountMinorUnits).toBe(sent);
			expect(await amounts(shop, sale, LedgerEntryType.TransferReversal)).toEqual([sent]);
			expect(await amounts(shop, sale, LedgerEntryType.SellerDebt)).toEqual([]);
			expect((await amounts(shop, sale, LedgerEntryType.SellerDebtRecovery)).sort()).toEqual([-SHARE, SHARE]);
			expect(await shop.owed()).toBe(SHARE);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});

	it("follows a payout that was kept whole for a debt through a dispute that is opened and won", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			const sale = await shop.sell();
			await shop.deliver(sale);
			expect(transfersFor(shop, sale)).toEqual([]);
			expect(await shop.owed()).toBe(0);

			await chargeback(shop, sale);
			expect(shop.payments.reversals).toHaveLength(1);
			expect(await shop.owed()).toBe(SHARE);

			await settleDispute(shop, sale, true);
			expect(transfersFor(shop, sale)).toEqual([]);
			expect(await shop.owed()).toBe(0);
			expect(await shop.ledgerTotal(sale)).toBe(sale.totalMinorUnits + sale.commissionMinorUnits - SHARE);

			await refundSubOrder(shop.db, shop.payments, sale.subOrderId);
			expect(await shop.owed()).toBe(SHARE);
			expect(await shop.ledgerTotal(sale)).toBe(0);
		});
	});
});

describe("the ledger and the payment provider with seller debts", () => {
	it("agree on every movement, and each order and the seller net out", async () => {
		await withShop(async (shop) => {
			const lost = await shop.sell();
			await shop.deliver(lost);
			shop.payments.reversibleMinorUnits = 1000;
			await chargeback(shop, lost);
			await settleDispute(shop, lost, false);
			shop.payments.reversibleMinorUnits = null;

			const refunded = await shop.sell({ priceMinorUnits: LARGE_PRICE });
			await shop.deliver(refunded);
			await refundSubOrder(shop.db, shop.payments, refunded.subOrderId);

			const reduced = await shop.sell();
			await shop.deliver(reduced);

			const won = await shop.sell();
			await shop.deliver(won);
			shop.payments.reversibleMinorUnits = 0;
			await chargeback(shop, won);
			await settleDispute(shop, won, true);

			shop.payments.balanceTransactions = [
				...shop.payments.settledTransactions(),
				{ id: "txn_lost", sourceId: notice(lost).disputeId, amountMinorUnits: -lost.totalMinorUnits, feeMinorUnits: 0 },
				{ id: "txn_won_out", sourceId: notice(won).disputeId, amountMinorUnits: -won.totalMinorUnits, feeMinorUnits: 0 },
				{ id: "txn_won_back", sourceId: notice(won).disputeId, amountMinorUnits: won.totalMinorUnits, feeMinorUnits: 0 },
			];
			const result = await reconcileLedger(shop.db, shop.payments, { from: new Date(Date.now() - DAY), to: new Date() });

			expect(result.drift).toEqual([]);
			expect(transfersFor(shop, refunded)).toEqual([refunded.shareMinorUnits - (SHARE - 1000)]);
			expect(transfersFor(shop, reduced)).toEqual([1000]);
			expect(transfersFor(shop, won)).toEqual([SHARE]);
			expect(await shop.ledgerTotal(lost)).toBe(0);
			expect(await shop.ledgerTotal(refunded)).toBe(0);
			expect(await shop.ledgerTotal(reduced)).toBe(reduced.totalMinorUnits + reduced.commissionMinorUnits - SHARE);
			expect(await shop.ledgerTotal(won)).toBe(won.totalMinorUnits + won.commissionMinorUnits - SHARE);

			const debtEntries = (await Promise.all([lost, refunded, reduced, won].map((sale) => shop.ledger(sale))))
				.flat()
				.filter((entry) => SELLER_DEBT_TYPES.includes(entry.type));
			expect(debtEntries.length).toBeGreaterThan(0);
			expect(debtEntries.reduce((sum, entry) => sum + entry.amountMinorUnits, 0)).toBe(0);
			expect(await shop.owed()).toBe(0);
		});
	});
});

describe("seller debts through the API", () => {
	async function userId(client: TestClient): Promise<string> {
		const response = await client.request("/api/auth/get-session");
		return (await response.json<{ user: { id: string } }>()).user.id;
	}

	async function registeredSeller(name: string): Promise<{ client: TestClient; sellerId: string; sellerUserId: string }> {
		const client = await signUp(name);
		const created = await client.request("/api/sellers", {
			method: "POST",
			body: { displayName: `${name}'s pottery`, traderStatus: TraderStatus.Private },
		});
		const { seller } = await created.json<{ seller: { id: string } }>();
		const stripeAccountId = `acct_test_${crypto.randomUUID()}`;
		await withDatabase(env.DB.connectionString, async (db) => {
			await attachStripeAccount(db, seller.id, stripeAccountId);
			await setTransfersActive(db, stripeAccountId, true);
		});
		return { client, sellerId: seller.id, sellerUserId: await userId(client) };
	}

	it("shows a seller what they owe, shows nothing owed to a seller in good standing, and lists debtors to staff only", async () => {
		const debtor = await registeredSeller("Dana");
		const clear = await registeredSeller("Cleo");
		await withDatabase(env.DB.connectionString, async (db) => {
			await owing(openShop(db, debtor), 1200);
		});

		const mine = await (await debtor.client.request("/api/sellers/me")).json<{ debts: unknown[] }>();
		expect(mine.debts).toEqual([{ currency: Currency.USD, owedMinorUnits: 1200 }]);
		const theirs = await (await clear.client.request("/api/sellers/me")).json<{ debts: unknown[] }>();
		expect(theirs.debts).toEqual([]);

		expect((await debtor.client.request("/api/admin/seller-debts")).status).toBe(404);
		const staff = await clear.client.requestAs({ ADMIN_USER_IDS: clear.sellerUserId }, "/api/admin/seller-debts");
		const { debts } = await staff.json<{ debts: { sellerId: string }[] }>();
		expect(debts.filter((debt) => debt.sellerId === debtor.sellerId)).toEqual([
			expect.objectContaining({ sellerName: "Dana's pottery", currency: Currency.USD, owedMinorUnits: 1200 }),
		]);
		expect(debts.some((debt) => debt.sellerId === clear.sellerId)).toBe(false);
	});

	it("drops a seller from the staff list once the debt is repaid", async () => {
		await withShop(async (shop) => {
			await owing(shop);
			expect((await listSellersInDebt(shop.db)).some((debt) => debt.sellerId === shop.sellerId)).toBe(true);

			await shop.deliver(await shop.sell());

			expect((await listSellersInDebt(shop.db)).some((debt) => debt.sellerId === shop.sellerId)).toBe(false);
		});
	});
});

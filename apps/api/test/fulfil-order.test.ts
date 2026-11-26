import {
	type Database,
	findOrderDetails,
	findSubOrderContext,
	listLedgerEntries,
	schema,
	setTransfersActive,
	withDatabase,
} from "@auctionhouse/db";
import {
	Currency,
	DeliverySource,
	DriftReason,
	LedgerEntryType,
	ListingCondition,
	ListingStatus,
	Region,
	SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import {
	confirmDelivery,
	DuePayoutOutcome,
	markShipped,
	payOutIfDue,
	payOutSubOrder,
	recordDelivery,
	refundSubOrder,
	releaseHeldPayout,
	reportProblem,
} from "../src/use-cases/fulfil-order";
import { closeDispute, DisputeOutcome, ExternalRefundOutcome, openDispute, recordExternalRefund } from "../src/use-cases/disputes";
import { textToHtml } from "../src/email/cloudflare-mailer";
import { notifyOrderPaid, notifyProblemReported, notifyShipped } from "../src/use-cases/notifications";
import type { EmailMessage, Mailer } from "../src/use-cases/ports";
import { payDueSubOrders } from "../src/use-cases/pay-due-sub-orders";
import { reconcileLedger } from "../src/use-cases/reconcile-ledger";
import { settleCheckout } from "../src/use-cases/settle-checkout";
import { startCheckout } from "../src/use-cases/start-checkout";
import { type FakePayments, fakePayments } from "./fake-payments";
import { CERAMICS_ROW } from "./fixtures";
import { type FakeScheduler, fakeScheduler } from "./fake-scheduler";

const PRICE = 3200;
const SHIPPING = 600;
const TOTAL = PRICE + SHIPPING;
const COMMISSION = 266;
const SELLER_SHARE = TOTAL - COMMISSION;

interface PaidOrder {
	readonly db: Database;
	readonly payments: FakePayments;
	readonly scheduler: FakeScheduler;
	readonly orderId: string;
	readonly subOrderId: string;
	readonly buyerId: string;
	readonly sellerUserId: string;
	readonly sellerAccountId: string;
	status(): Promise<SubOrderStatus | undefined>;
	ledgerTotal(): Promise<number>;
}

async function newUser(db: Database): Promise<string> {
	const id = crypto.randomUUID();
	await db.insert(schema.user).values({ id, name: "Test User", email: `${id}@example.com` });
	return id;
}

async function paidOrder(run: (paid: PaidOrder) => Promise<void>): Promise<void> {
	await withDatabase(env.DB.connectionString, async (db) => {
		const sellerUserId = await newUser(db);
		const buyerId = await newUser(db);
		const sellers = await db
			.insert(schema.seller)
			.values({
				userId: sellerUserId,
				displayName: "Kiln and Clay",
				region: Region.US,
				traderStatus: TraderStatus.Private,
				stripeAccountId: `acct_fake_${sellerUserId}`,
				transfersActive: true,
			})
			.returning({ id: schema.seller.id });
		const seller = sellers[0];
		if (!seller) throw new Error("seller was not created");
		const listings = await db
			.insert(schema.listing)
			.values({
				sellerId: seller.id,
				title: "Hand-thrown stoneware mug",
				description: "Speckled glaze.",
				condition: ListingCondition.New,
				...CERAMICS_ROW,
				status: ListingStatus.Active,
				currency: Currency.USD,
				priceMinorUnits: PRICE,
				shippingMinorUnits: SHIPPING,
				quantity: 1,
			})
			.returning({ id: schema.listing.id });
		const listing = listings[0];
		if (!listing) throw new Error("listing was not created");
		await env.LISTING.get(env.LISTING.idFromName(listing.id)).setQuantity(1);

		const payments = fakePayments();
		const started = await startCheckout(db, env.LISTING, payments, {
			buyerId,
			listingIds: [listing.id],
			successUrl: (orderId) => `https://app.example/orders/${orderId}`,
			cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
		});
		const sessionId = started.url.replace("https://pay.example/", "");
		payments.pay(sessionId);
		await settleCheckout(db, env.LISTING, env.CART, payments, sessionId);
		const subOrder = (await findOrderDetails(db, started.orderId))?.subOrders[0];
		if (!subOrder) throw new Error("sub-order was not created");

		await run({
			db,
			payments,
			scheduler: fakeScheduler(),
			orderId: started.orderId,
			subOrderId: subOrder.id,
			buyerId,
			sellerUserId,
			sellerAccountId: `acct_fake_${sellerUserId}`,
			status: async () => (await findSubOrderContext(db, subOrder.id))?.subOrder.status,
			ledgerTotal: async () =>
				(await listLedgerEntries(db, started.orderId)).reduce((sum, entry) => sum + entry.amountMinorUnits, 0),
		});
	});
}

describe("fulfilment and payout", () => {
	it("pays the seller their share once the buyer confirms delivery", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			expect(await p.status()).toBe(SubOrderStatus.Shipped);

			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });

			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers).toHaveLength(1);
			expect(p.payments.transfers[0]).toMatchObject({
				amountMinorUnits: SELLER_SHARE,
				orderId: p.orderId,
				chargeId: `ch_fake_${p.orderId}`,
			});
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE);
		});
	});

	it("never pays out before delivery", async () => {
		await paidOrder(async (p) => {
			await expect(payOutSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("sub_order_wrong_state");
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await expect(payOutSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("sub_order_wrong_state");
			expect(p.payments.transfers).toHaveLength(0);
		});
	});

	it("pays out once even if delivery is confirmed twice", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			await expect(
				confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId }),
			).rejects.toThrow("sub_order_wrong_state");

			expect(p.payments.transfers).toHaveLength(1);
			const transfers = (await listLedgerEntries(p.db, p.orderId)).filter(
				(entry) => entry.type === LedgerEntryType.Transfer,
			);
			expect(transfers).toHaveLength(1);
		});
	});

	it("only lets the order's seller ship and the order's buyer confirm", async () => {
		await paidOrder(async (p) => {
			const stranger = await newUser(p.db);
			await expect(
				markShipped(p.db, p.scheduler, null, { sellerUserId: stranger, subOrderId: p.subOrderId, trackingNumber: "X" }),
			).rejects.toThrow("sub_order_not_found");
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await expect(
				confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: stranger, subOrderId: p.subOrderId }),
			).rejects.toThrow("sub_order_not_found");
			await expect(
				confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.sellerUserId, subOrderId: p.subOrderId }),
			).rejects.toThrow("sub_order_not_found");
			expect(p.payments.transfers).toHaveLength(0);
		});
	});

	it("accepts the buyer's confirmation while the seller cannot be paid, and pays on the next sweep", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await setTransfersActive(p.db, p.sellerAccountId, false);

			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			expect(await p.status()).toBe(SubOrderStatus.Delivered);
			expect(p.payments.transfers).toHaveLength(0);

			await setTransfersActive(p.db, p.sellerAccountId, true);
			await payDueSubOrders(p.db, p.payments, new Date());
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
		});
	});
});

describe("delayed payout", () => {
	const ship = (p: PaidOrder) =>
		markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });

	it("starts the payout timer when the seller ships and tells it when the buyer confirms", async () => {
		await paidOrder(async (p) => {
			await ship(p);
			expect(p.scheduler.started).toEqual([p.subOrderId]);

			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			expect(p.scheduler.delivered).toEqual([{ subOrderId: p.subOrderId, source: DeliverySource.Buyer }]);
			expect(await payOutIfDue(p.db, p.payments, p.subOrderId)).toBe(DuePayoutOutcome.NotDue);
			expect(p.payments.transfers).toHaveLength(1);
		});
	});

	it("marks an unconfirmed order delivered without paying, then pays when the problem window ends", async () => {
		await paidOrder(async (p) => {
			await ship(p);
			await recordDelivery(p.db, p.subOrderId, DeliverySource.Timeout);
			expect(await p.status()).toBe(SubOrderStatus.Delivered);
			expect(p.payments.transfers).toHaveLength(0);

			expect(await payOutIfDue(p.db, p.payments, p.subOrderId)).toBe(DuePayoutOutcome.PaidOut);
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers).toHaveLength(1);
		});
	});

	it("holds the payout when the buyer reports a problem, until it is released", async () => {
		await paidOrder(async (p) => {
			await ship(p);
			await recordDelivery(p.db, p.subOrderId, DeliverySource.Carrier);
			await reportProblem(p.db, { buyerId: p.buyerId, subOrderId: p.subOrderId, description: "The box arrived empty." });
			expect(await p.status()).toBe(SubOrderStatus.ProblemReported);

			expect(await payOutIfDue(p.db, p.payments, p.subOrderId)).toBe(DuePayoutOutcome.NotDue);
			expect(p.payments.transfers).toHaveLength(0);
			await expect(
				confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId }),
			).rejects.toThrow("sub_order_wrong_state");

			await releaseHeldPayout(p.db, p.payments, p.subOrderId);
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers).toHaveLength(1);
		});
	});

	it("refunds a reported problem in full and never pays the seller", async () => {
		await paidOrder(async (p) => {
			await ship(p);
			await reportProblem(p.db, { buyerId: p.buyerId, subOrderId: p.subOrderId, description: "It never arrived." });
			await refundSubOrder(p.db, p.payments, p.subOrderId);

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(await payOutIfDue(p.db, p.payments, p.subOrderId)).toBe(DuePayoutOutcome.NotDue);
			expect(p.payments.transfers).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("only lets the buyer report a problem, and only after shipping and before payout", async () => {
		await paidOrder(async (p) => {
			const report = (buyerId: string) =>
				reportProblem(p.db, { buyerId, subOrderId: p.subOrderId, description: "Something is wrong with this." });
			await expect(report(p.buyerId)).rejects.toThrow("sub_order_wrong_state");
			await ship(p);
			await expect(report(p.sellerUserId)).rejects.toThrow("sub_order_not_found");
			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			await expect(report(p.buyerId)).rejects.toThrow("sub_order_wrong_state");
		});
	});
});

describe("refunds", () => {
	it("refunds the buyer in full before payout and leaves the ledger at zero", async () => {
		await paidOrder(async (p) => {
			await refundSubOrder(p.db, p.payments, p.subOrderId);

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.refunds[0]?.amountMinorUnits).toBe(TOTAL);
			expect(p.payments.reversals).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("takes the seller's share back when refunding after payout", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });

			await refundSubOrder(p.db, p.payments, p.subOrderId);

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.refunds[0]?.amountMinorUnits).toBe(TOTAL);
			expect(p.payments.reversals[0]?.amountMinorUnits).toBe(SELLER_SHARE);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("cannot refund the same sub-order twice", async () => {
		await paidOrder(async (p) => {
			await refundSubOrder(p.db, p.payments, p.subOrderId);
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("sub_order_wrong_state");
			expect(p.payments.refunds).toHaveLength(1);
		});
	});

	it("never leaves the seller paid when a refund and a payout are requested together", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });

			await Promise.allSettled([
				withDatabase(env.DB.connectionString, (db) =>
					confirmDelivery(db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId }),
				),
				withDatabase(env.DB.connectionString, (db) => refundSubOrder(db, p.payments, p.subOrderId)),
				withDatabase(env.DB.connectionString, (db) => refundSubOrder(db, p.payments, p.subOrderId)),
			]);

			const status = await p.status();
			const transferred = p.payments.transfers.length;
			const reversed = p.payments.reversals.length;
			const refunded = p.payments.refunds.length;
			expect(refunded).toBeLessThanOrEqual(1);
			if (status === SubOrderStatus.Refunded) {
				expect(refunded).toBe(1);
				expect(reversed).toBe(transferred);
				expect(await p.ledgerTotal()).toBe(0);
			} else {
				expect(status).toBe(SubOrderStatus.PaidOut);
				expect(refunded).toBe(0);
				expect(transferred).toBe(1);
			}
		});
	});

	it("finishes a refund that was interrupted after it was claimed", async () => {
		await paidOrder(async (p) => {
			p.payments.failNextRefund = true;
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("payment provider unavailable");
			expect(await p.status()).toBe(SubOrderStatus.Refunding);

			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("keeps the payout claimed when the transfer outcome is unknown, blocks refunds, and finishes on retry", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			p.payments.loseNextTransferResponse = true;

			await expect(
				confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId }),
			).rejects.toThrow("connection lost");
			expect(await p.status()).toBe(SubOrderStatus.PayingOut);

			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("sub_order_wrong_state");
			expect(p.payments.refunds).toHaveLength(0);

			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers).toHaveLength(1);

			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(p.payments.reversals).toHaveLength(1);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});
});

describe("card disputes", () => {
	const deliver = async (p: PaidOrder) => {
		await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
		await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
	};
	const dispute = (p: PaidOrder) => ({
		chargeId: `ch_fake_${p.orderId}`,
		disputeId: `dp_fake_${p.orderId}`,
		amountMinorUnits: TOTAL,
		fundsWithdrawn: true,
	});

	it("blocks the payout and refunds while a dispute is open", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			expect(await openDispute(p.db, p.payments, dispute(p))).toBe(DisputeOutcome.Recorded);

			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("order_disputed");
			expect(await payOutIfDue(p.db, p.payments, p.subOrderId)).toBe(DuePayoutOutcome.NotDue);
			expect(p.payments.transfers).toHaveLength(0);
		});
	});

	it("takes the seller's payout back when a dispute opens after payout, once", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await openDispute(p.db, p.payments, dispute(p));
			await openDispute(p.db, p.payments, dispute(p));

			expect(p.payments.reversals).toHaveLength(1);
			expect(p.payments.reversals[0]?.amountMinorUnits).toBe(SELLER_SHARE);
			expect(await p.ledgerTotal()).toBe(COMMISSION);
		});
	});

	it("closes the order as refunded and gives up the commission when the dispute is lost", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await openDispute(p.db, p.payments, dispute(p));
			await closeDispute(p.db, p.payments, { ...dispute(p), won: false });

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(await p.ledgerTotal()).toBe(0);
			expect(p.payments.refunds).toHaveLength(0);
		});
	});

	it("pays the seller again when the dispute is won", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await openDispute(p.db, p.payments, dispute(p));
			await closeDispute(p.db, p.payments, { ...dispute(p), won: true });

			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers).toHaveLength(2);
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE);
			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(p.payments.reversals).toHaveLength(2);
		});
	});

	it("holds the payout during an inquiry without taking money back, and releases it when the inquiry closes", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await openDispute(p.db, p.payments, { ...dispute(p), fundsWithdrawn: false });
			expect(p.payments.reversals).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE);
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow("order_disputed");

			await closeDispute(p.db, p.payments, { ...dispute(p), won: true });
			expect(p.payments.transfers).toHaveLength(1);
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE);
			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(await p.status()).toBe(SubOrderStatus.Refunded);
		});
	});

	it("takes money back when an inquiry escalates to a chargeback", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await openDispute(p.db, p.payments, { ...dispute(p), fundsWithdrawn: false });
			await openDispute(p.db, p.payments, { ...dispute(p), fundsWithdrawn: true });
			await openDispute(p.db, p.payments, { ...dispute(p), fundsWithdrawn: false });

			expect(p.payments.reversals).toHaveLength(1);
			expect(await p.ledgerTotal()).toBe(COMMISSION);
		});
	});

	it("handles a lost dispute whose closing notice arrives first, and ignores the late opening notice", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			await closeDispute(p.db, p.payments, { ...dispute(p), won: false });
			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.reversals).toHaveLength(1);
			expect(await p.ledgerTotal()).toBe(0);

			expect(await openDispute(p.db, p.payments, dispute(p))).toBe(DisputeOutcome.AlreadyClosed);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("never leaves a seller paid on a lost dispute, even when the payout was in flight", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await recordDelivery(p.db, p.subOrderId, DeliverySource.Carrier);
			p.payments.loseNextTransferResponse = true;
			await expect(payOutSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow();
			expect(await p.status()).toBe(SubOrderStatus.PayingOut);

			await openDispute(p.db, p.payments, dispute(p));
			await closeDispute(p.db, p.payments, { ...dispute(p), won: false });
			expect(await p.status()).toBe(SubOrderStatus.PayingOut);

			await payDueSubOrders(p.db, p.payments, new Date());
			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.reversals).toHaveLength(1);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("does not pay out a delivered order after its dispute was lost", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await openDispute(p.db, p.payments, dispute(p));
			await closeDispute(p.db, p.payments, { ...dispute(p), won: false });

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			await payDueSubOrders(p.db, p.payments, new Date(Date.now() + 30 * 86_400_000));
			expect(p.payments.transfers.filter((transfer) => transfer.orderId === p.orderId)).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("settles cleanly when a refund failed after taking the payout back and the dispute is then lost", async () => {
		await paidOrder(async (p) => {
			await deliver(p);
			p.payments.failNextRefund = true;
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow();
			expect(await p.status()).toBe(SubOrderStatus.Refunding);
			expect(p.payments.reversals).toHaveLength(1);

			await openDispute(p.db, p.payments, dispute(p));
			expect(p.payments.reversals).toHaveLength(1);
			await closeDispute(p.db, p.payments, { ...dispute(p), won: false });

			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.refunds).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});

	it("ignores a dispute on a charge it does not know", async () => {
		await paidOrder(async (p) => {
			const outcome = await openDispute(p.db, p.payments, {
				chargeId: "ch_unknown",
				disputeId: "dp_unknown",
				amountMinorUnits: 1,
				fundsWithdrawn: true,
			});
			expect(outcome).toBe(DisputeOutcome.UnknownCharge);
		});
	});
});

describe("refunds made outside the app", () => {
	it("records a full refund made in the payment dashboard and takes the payout back", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			const refund = { chargeId: `ch_fake_${p.orderId}`, amountRefundedMinorUnits: TOTAL, fullyRefunded: true };
			p.payments.dashboardRefunds = [{ id: `re_dashboard_${p.orderId}`, amountMinorUnits: TOTAL }];

			expect(await recordExternalRefund(p.db, p.payments, refund)).toBe(ExternalRefundOutcome.Recorded);
			expect(await p.status()).toBe(SubOrderStatus.Refunded);
			expect(p.payments.reversals).toHaveLength(1);
			expect(p.payments.refunds).toHaveLength(0);
			expect(await p.ledgerTotal()).toBe(0);
			expect(await recordExternalRefund(p.db, p.payments, refund)).toBe(ExternalRefundOutcome.AlreadyRecorded);
		});
	});

	it("does nothing for a refund the app made itself, and flags a partial one for review", async () => {
		await paidOrder(async (p) => {
			const charge = `ch_fake_${p.orderId}`;
			expect(
				await recordExternalRefund(p.db, p.payments, { chargeId: charge, amountRefundedMinorUnits: 500, fullyRefunded: false }),
			).toBe(ExternalRefundOutcome.NeedsReview);
			expect(await p.status()).toBe(SubOrderStatus.Paid);

			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(
				await recordExternalRefund(p.db, p.payments, { chargeId: charge, amountRefundedMinorUnits: TOTAL, fullyRefunded: true }),
			).toBe(ExternalRefundOutcome.AlreadyRecorded);
		});
	});
});

describe("a refund notice that arrives while the app's own refund is still in progress", () => {
	it("is left to the app's refund to record", async () => {
		await paidOrder(async (p) => {
			p.payments.failNextRefund = true;
			await expect(refundSubOrder(p.db, p.payments, p.subOrderId)).rejects.toThrow();
			expect(await p.status()).toBe(SubOrderStatus.Refunding);

			const notice = { chargeId: `ch_fake_${p.orderId}`, amountRefundedMinorUnits: TOTAL, fullyRefunded: true };
			expect(await recordExternalRefund(p.db, p.payments, notice)).toBe(ExternalRefundOutcome.Recorded);
			expect(await p.status()).toBe(SubOrderStatus.Refunding);

			await refundSubOrder(p.db, p.payments, p.subOrderId);
			expect(await p.ledgerTotal()).toBe(0);
		});
	});
});

describe("hourly payout sweep", () => {
	const DAY = 86_400_000;

	it("pays deliveries whose problem window has ended and leaves the rest", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await recordDelivery(p.db, p.subOrderId, DeliverySource.Carrier);

			await payDueSubOrders(p.db, p.payments, new Date(Date.now() + DAY));
			expect(await p.status()).toBe(SubOrderStatus.Delivered);

			await payDueSubOrders(p.db, p.payments, new Date(Date.now() + 4 * DAY));
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
			expect(p.payments.transfers.filter((transfer) => transfer.orderId === p.orderId)).toHaveLength(1);
		});
	});

	it("retries a payout that failed and skips disputed orders", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await recordDelivery(p.db, p.subOrderId, DeliverySource.Timeout);
			const later = new Date(Date.now() + 4 * DAY);

			const notice = { chargeId: `ch_fake_${p.orderId}`, disputeId: `dp_fake_${p.orderId}`, amountMinorUnits: TOTAL };
			await openDispute(p.db, p.payments, { ...notice, fundsWithdrawn: true });
			await payDueSubOrders(p.db, p.payments, later);
			expect(await p.status()).toBe(SubOrderStatus.Delivered);

			await closeDispute(p.db, p.payments, { ...notice, won: true });
			p.payments.failNextTransfer = true;
			await payDueSubOrders(p.db, p.payments, later);
			await payDueSubOrders(p.db, p.payments, later);
			expect(await p.status()).toBe(SubOrderStatus.PaidOut);
		});
	});
});

describe("daily reconciliation", () => {
	it("finds no drift when the payment provider's movements match the ledger, and records its fees", async () => {
		await paidOrder(async (p) => {
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await confirmDelivery(p.db, p.payments, p.scheduler, { buyerId: p.buyerId, subOrderId: p.subOrderId });
			const transferId = p.payments.transfers[0] ? `tr_fake_${p.payments.transfers[0].idempotencyKey}` : "";
			p.payments.balanceTransactions = [
				{ id: `txn_charge_${p.orderId}`, sourceId: `ch_fake_${p.orderId}`, amountMinorUnits: TOTAL, feeMinorUnits: 140 },
				{ id: `txn_transfer_${p.orderId}`, sourceId: transferId, amountMinorUnits: -SELLER_SHARE, feeMinorUnits: 0 },
				{ id: `txn_fee_${p.orderId}`, sourceId: null, amountMinorUnits: -200, feeMinorUnits: 0 },
			];
			const window = { from: new Date(Date.now() - 86_400_000), to: new Date() };

			const result = await reconcileLedger(p.db, p.payments, window);
			expect(result).toEqual({ drift: [], unattributedFeesMinorUnits: 200 });
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE - 140);

			await reconcileLedger(p.db, p.payments, window);
			expect(await p.ledgerTotal()).toBe(TOTAL + COMMISSION - SELLER_SHARE - 140);
		});
	});

	it("reports a provider movement the ledger does not have", async () => {
		await paidOrder(async (p) => {
			p.payments.balanceTransactions = [
				{ id: `txn_charge_${p.orderId}`, sourceId: `ch_fake_${p.orderId}`, amountMinorUnits: TOTAL, feeMinorUnits: 0 },
				{ id: `txn_refund_${p.orderId}`, sourceId: `re_stray_${p.orderId}`, amountMinorUnits: -500, feeMinorUnits: 0 },
			];
			const result = await reconcileLedger(p.db, p.payments, { from: new Date(Date.now() - 86_400_000), to: new Date() });
			expect(result.drift).toEqual([
				{ sourceId: `re_stray_${p.orderId}`, reason: DriftReason.MissingFromLedger, providerMinorUnits: -500, ledgerMinorUnits: 0 },
			]);
		});
	});
});

describe("emails", () => {
	const BASE_URL = "https://krimsy.example";
	const outbox = () => {
		const sent: EmailMessage[] = [];
		const mailer: Mailer = {
			async send(message) {
				sent.push(message);
			},
		};
		return { sent, mailer };
	};

	it("confirms a paid order to the buyer and tells the seller they made a sale", async () => {
		await paidOrder(async (p) => {
			const { sent, mailer } = outbox();
			await notifyOrderPaid(p.db, mailer, p.orderId, BASE_URL);

			expect(sent.map((message) => message.subject)).toEqual([
				"Your Krimsy order is confirmed",
				"You made a sale on Krimsy",
			]);
			expect(sent[0]?.to).toBe(`${p.buyerId}@example.com`);
			expect(sent[0]?.text).toContain("You paid $38.00");
			expect(sent[0]?.text).toContain(`${BASE_URL}/orders/${p.orderId}`);
			expect(sent[1]?.to).toBe(`${p.sellerUserId}@example.com`);
			expect(sent[1]?.text).toContain("Hand-thrown stoneware mug");
			expect(sent[1]?.text).toContain("You will receive $35.34 after delivery");
		});
	});

	it("tells the buyer when an order ships and the seller when a problem is reported", async () => {
		await paidOrder(async (p) => {
			const { sent, mailer } = outbox();
			await markShipped(p.db, p.scheduler, null, { sellerUserId: p.sellerUserId, subOrderId: p.subOrderId, trackingNumber: "1Z999" });
			await notifyShipped(p.db, mailer, p.subOrderId, BASE_URL);
			await reportProblem(p.db, { buyerId: p.buyerId, subOrderId: p.subOrderId, description: "The handle arrived broken." });
			await notifyProblemReported(p.db, mailer, p.subOrderId, BASE_URL);

			expect(sent[0]).toMatchObject({ to: `${p.buyerId}@example.com`, subject: "Kiln and Clay shipped your order" });
			expect(sent[0]?.text).toContain("Tracking number: 1Z999");
			expect(sent[1]?.to).toBe(`${p.sellerUserId}@example.com`);
			expect(sent[1]?.text).toContain('They wrote: "The handle arrived broken."');
		});
	});

	it("does not fail the caller when an email cannot be sent, and escapes text for the HTML copy", async () => {
		await paidOrder(async (p) => {
			const failing: Mailer = {
				async send() {
					throw new Error("mail service unavailable");
				},
			};
			await expect(notifyOrderPaid(p.db, failing, p.orderId, BASE_URL)).resolves.toBeUndefined();
		});
		expect(textToHtml("Hi <b>Sam</b> & co\nline two\n\nNext")).toBe(
			"<p>Hi &lt;b&gt;Sam&lt;/b&gt; &amp; co<br>line two</p><p>Next</p>",
		);
	});
});

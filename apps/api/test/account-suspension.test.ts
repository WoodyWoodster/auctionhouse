import {
	type Database,
	findListingById,
	findOrderDetails,
	findSubOrderContext,
	schema,
	withDatabase,
} from "@auctionhouse/db";
import { HeldPayoutReason, ListingStatus, OrderStatus, ReportReason, SubOrderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { ACCOUNT_SUSPENDED_AUTH_CODE } from "../src/auth";
import {
	liftSuspension,
	refundSuspendedSellerOrders,
	type StaffCheck,
	suspendAccount,
} from "../src/use-cases/account-suspension";
import { confirmDelivery, DuePayoutOutcome, markShipped, payOutIfDue, releaseHeldPayout } from "../src/use-cases/fulfil-order";
import { viewHeldPayouts } from "../src/use-cases/held-payouts";
import { notifyUnshippedOrderRefunded } from "../src/use-cases/notifications";
import { payDueSubOrders } from "../src/use-cases/pay-due-sub-orders";
import { settleCheckout } from "../src/use-cases/settle-checkout";
import { startCheckout } from "../src/use-cases/start-checkout";
import { newListing, newSeller, newUser } from "./cart-fixtures";
import { type FakePayments, fakePayments } from "./fake-payments";
import { fakeScheduler } from "./fake-scheduler";
import { anonymous, signUp } from "./helpers";
import {
	BASE_URL,
	errorCode,
	openReportId,
	outbox,
	pedal,
	publishedListing,
	type StaffMember,
	shop,
	staffMember,
	UNREACHABLE_EMAIL,
	userId,
} from "./moderation-fixtures";

const REASON = "Repeatedly listed counterfeit goods after two warnings from staff.";
const LIFT_NOTE = "Seller sent proof of authenticity for every item.";
const PRICE = 3200;
const SHIPPING = 600;
const NOBODY_IS_STAFF: StaffCheck = () => false;

interface RequestOptions {
	readonly method?: string;
	readonly body?: unknown;
}

interface Suspension {
	readonly statementOfReasons: string;
	readonly suspendedByName: string;
	readonly liftedByName: string | null;
	readonly liftNote: string | null;
}

interface AccountReview {
	readonly userId: string;
	readonly email: string;
	readonly staff: boolean;
	readonly heldMessages: number;
	readonly removedListings: number;
	readonly suspension: Suspension | null;
	readonly pastSuspensions: Suspension[];
}

function suspend(staff: StaffMember, targetId: string, statementOfReasons = REASON): Promise<Response> {
	return staff.post(`/api/admin/accounts/${targetId}/suspend`, { statementOfReasons });
}

function lift(staff: StaffMember, targetId: string, note = LIFT_NOTE): Promise<Response> {
	return staff.post(`/api/admin/accounts/${targetId}/lift-suspension`, { note });
}

async function find(staff: StaffMember, email: string): Promise<AccountReview> {
	const response = await staff.post("/api/admin/accounts/find", { email });
	return (await response.json<{ account: AccountReview }>()).account;
}

function listingStatus(listingId: string): Promise<ListingStatus | undefined> {
	return withDatabase(env.DB.connectionString, async (db) => (await findListingById(db, listingId))?.status);
}

async function shopListingIds(sellerId: string): Promise<string[]> {
	const response = await anonymous(`/api/listings?seller=${sellerId}`);
	return (await response.json<{ listings: { id: string }[] }>()).listings.map((listing) => listing.id);
}

describe("suspending an account", () => {
	it("records who suspended an account and why, and who lifted it, as a history staff can read", async () => {
		const staff = await staffMember("Avery");
		const person = await signUp("Blake");
		const personId = await userId(person);

		expect((await suspend(staff, personId, "Too short.")).status).toBe(400);
		const suspended = await suspend(staff, personId);
		expect(suspended.status).toBe(200);
		expect(await suspended.json()).toMatchObject({ suspended: true, hiddenListings: 0, refundedOrders: 0 });
		const twice = await suspend(staff, personId);
		expect(twice.status).toBe(409);
		expect(await errorCode(twice)).toBe("account_already_suspended");

		const found = await find(staff, person.email.toUpperCase());
		expect(found).toMatchObject({ userId: personId, email: person.email, staff: false, heldMessages: 0 });
		expect(found.suspension).toMatchObject({ statementOfReasons: REASON, suspendedByName: "Avery", liftedByName: null });
		const queue = await (await staff.get("/api/admin/accounts-to-review")).json<{ accounts: AccountReview[] }>();
		expect(queue.accounts.find((account) => account.userId === personId)?.suspension?.statementOfReasons).toBe(REASON);

		expect((await lift(staff, personId, "")).status).toBe(400);
		expect(await (await lift(staff, personId)).json()).toEqual({ lifted: true, restoredListings: 0 });
		const liftedTwice = await lift(staff, personId);
		expect(liftedTwice.status).toBe(409);
		expect(await errorCode(liftedTwice)).toBe("account_not_suspended");

		await suspend(staff, personId, "Suspended a second time for sending abusive messages.");
		const history = await find(staff, person.email);
		expect(history.suspension?.statementOfReasons).toBe("Suspended a second time for sending abusive messages.");
		expect(history.pastSuspensions).toEqual([
			expect.objectContaining({ statementOfReasons: REASON, suspendedByName: "Avery", liftedByName: "Avery", liftNote: LIFT_NOTE }),
		]);
		await lift(staff, personId);
	});

	it("hides the suspension tools from everyone but staff, and reports unknown accounts", async () => {
		const staff = await staffMember("Casey");
		const person = await signUp("Devon");
		const personId = await userId(person);
		const post = (path: string, body: unknown) => person.request(path, { method: "POST", body });

		expect((await person.request("/api/admin/accounts-to-review")).status).toBe(404);
		expect((await post("/api/admin/accounts/find", { email: person.email })).status).toBe(404);
		expect((await post(`/api/admin/accounts/${staff.id}/suspend`, { statementOfReasons: REASON })).status).toBe(404);
		expect((await post(`/api/admin/accounts/${personId}/lift-suspension`, { note: LIFT_NOTE })).status).toBe(404);
		expect((await anonymous("/api/admin/accounts-to-review")).status).toBe(401);
		expect((await person.request("/api/me")).status).toBe(200);

		const unknown = await suspend(staff, crypto.randomUUID());
		expect([unknown.status, await errorCode(unknown)]).toEqual([404, "account_not_found"]);
		const unknownLift = await lift(staff, crypto.randomUUID());
		expect([unknownLift.status, await errorCode(unknownLift)]).toEqual([404, "account_not_found"]);
		const noSuchEmail = await staff.post("/api/admin/accounts/find", { email: "nobody@example.com" });
		expect([noSuchEmail.status, await errorCode(noSuchEmail)]).toEqual([404, "account_not_found"]);
	});

	it("never lets staff suspend themselves or another member of staff", async () => {
		const staff = await staffMember("Emery");
		const colleague = await signUp("Finley");
		const colleagueId = await userId(colleague);
		const bothStaff = `${staff.id}, ${colleagueId}`;

		const self = await suspend(staff, staff.id);
		expect([self.status, await errorCode(self)]).toEqual([403, "staff_account"]);
		const other = await staff.post(
			`/api/admin/accounts/${colleagueId}/suspend`,
			{ statementOfReasons: REASON },
			{ ADMIN_USER_IDS: bothStaff },
		);
		expect([other.status, await errorCode(other)]).toEqual([403, "staff_account"]);

		expect((await colleague.request("/api/me")).status).toBe(200);
		expect((await find(staff, colleague.email)).suspension).toBeNull();
	});
});

describe("a suspended person", () => {
	it("is signed out at once, cannot sign back in, and can again once the suspension is lifted", async () => {
		const staff = await staffMember("Gray");
		const person = await signUp("Harper");
		const personId = await userId(person);
		const signIn = () =>
			person.request("/api/auth/sign-in/email", {
				method: "POST",
				body: { email: person.email, password: person.password },
			});
		expect((await person.request("/api/me")).status).toBe(200);

		await suspend(staff, personId);

		expect((await person.request("/api/me")).status).toBe(401);
		expect(await (await person.request("/api/auth/get-session")).json()).toBeNull();
		const refused = await signIn();
		expect(refused.status).toBe(403);
		expect(await refused.json()).toMatchObject({ code: ACCOUNT_SUSPENDED_AUTH_CODE });
		expect((await person.request("/api/me")).status).toBe(401);
		const wrongPassword = await person.request("/api/auth/sign-in/email", {
			method: "POST",
			body: { email: person.email, password: "not-the-password" },
		});
		expect(wrongPassword.status).toBe(401);

		await lift(staff, personId);
		expect((await signIn()).status).toBe(200);
		expect((await person.request("/api/me")).status).toBe(200);
	});

	it("is refused with account_suspended on every action if a session outlives the suspension", async () => {
		const seller = await shop("Indigo");
		const other = await shop("Jules");
		const draft = await seller.client.request("/api/listings", { method: "POST", body: pedal });
		const draftId = (await draft.json<{ listing: { id: string } }>()).listing.id;
		const started = await seller.client.request("/api/conversations", { method: "POST", body: { listingId: other.listingId } });
		const { conversation } = await started.json<{ conversation: { id: string } }>();
		const staffId = await withDatabase(env.DB.connectionString, async (db) => {
			const id = await newUser(db);
			await db
				.insert(schema.accountSuspension)
				.values({ userId: seller.userId, statementOfReasons: REASON, suspendedBy: id });
			return id;
		});
		const attempt = (path: string, options: RequestOptions) => seller.client.request(path, options);

		const refusals = await Promise.all([
			attempt("/api/listings", { method: "POST", body: pedal }),
			attempt(`/api/listings/${draftId}/publish`, { method: "POST" }),
			attempt(`/api/listings/${seller.listingId}`, { method: "PATCH", body: { ...pedal, title: "Tape echo, boxed" } }),
			attempt(`/api/conversations/${conversation.id}/messages`, { method: "POST", body: { body: "Still there?" } }),
			attempt("/api/conversations", { method: "POST", body: { listingId: other.listingId } }),
			attempt("/api/cart/items", { method: "POST", body: { listingId: other.listingId } }),
			attempt("/api/cart/checkout", { method: "POST", body: {} }),
			attempt("/api/checkout", { method: "POST", body: { listingId: other.listingId } }),
		]);
		for (const refusal of refusals) {
			expect([refusal.status, await errorCode(refusal)]).toEqual([403, "account_suspended"]);
		}
		expect(await listingStatus(draftId)).toBe(ListingStatus.Draft);

		await withDatabase(env.DB.connectionString, (db) =>
			liftSuspension(db, { adminId: staffId, userId: seller.userId, note: LIFT_NOTE }, new Date()),
		);
		expect((await attempt("/api/cart/items", { method: "POST", body: { listingId: other.listingId } })).status).toBe(201);
	});
});

describe("a suspended seller's listings", () => {
	it("disappear from the listing page, shop, search and carts, and exactly those come back when the suspension is lifted", async () => {
		const staff = await staffMember("Kit");
		const seller = await shop("Lane");
		const buyer = await signUp("Morgan");
		const reporter = await signUp("Noor");
		const secondId = await publishedListing(seller.client, "Spring reverb tank");
		const removedId = await publishedListing(seller.client, "Ring modulator");
		const draft = await seller.client.request("/api/listings", { method: "POST", body: { ...pedal, title: "Unfinished fuzz" } });
		const draftId = (await draft.json<{ listing: { id: string } }>()).listing.id;
		const report = (listingId: string) =>
			reporter.request(`/api/listings/${listingId}/reports`, { method: "POST", body: { reason: ReportReason.Counterfeit } });
		const takeDown = async (listingId: string) =>
			staff.post(`/api/admin/reports/${await openReportId(staff, listingId)}/takedown`, { statementOfReasons: REASON });
		await report(removedId);
		expect((await takeDown(removedId)).status).toBe(200);
		await report(secondId);
		await buyer.request("/api/cart/items", { method: "POST", body: { listingId: seller.listingId } });
		expect((await shopListingIds(seller.sellerId)).sort()).toEqual([seller.listingId, secondId].sort());

		expect(await (await suspend(staff, seller.userId)).json()).toMatchObject({ hiddenListings: 2 });

		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(404);
		expect(await shopListingIds(seller.sellerId)).toEqual([]);
		const search = await anonymous(`/api/listings?seller=${seller.sellerId}&q=tape%20echo`);
		expect((await search.json<{ total: number }>()).total).toBe(0);
		const add = await buyer.request("/api/cart/items", { method: "POST", body: { listingId: secondId } });
		expect([add.status, await errorCode(add)]).toEqual([404, "listing_not_found"]);
		const buy = await buyer.request("/api/checkout", { method: "POST", body: { listingId: seller.listingId } });
		expect([buy.status, await errorCode(buy)]).toEqual([404, "listing_not_found"]);
		expect((await buyer.request("/api/conversations", { method: "POST", body: { listingId: seller.listingId } })).status).toBe(404);
		type Cart = { cart: { purchasableCount: number; groups: { items: { purchasable: boolean }[] }[] } };
		const cart = await (await buyer.request("/api/cart")).json<Cart>();
		expect(cart.cart.purchasableCount).toBe(0);
		expect(cart.cart.groups.flatMap((group) => group.items.map((item) => item.purchasable))).toEqual([false]);

		expect((await takeDown(secondId)).status).toBe(200);

		expect(await (await lift(staff, seller.userId)).json()).toEqual({ lifted: true, restoredListings: 1 });

		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(200);
		expect(await shopListingIds(seller.sellerId)).toEqual([seller.listingId]);
		expect(await listingStatus(secondId)).toBe(ListingStatus.Removed);
		expect(await listingStatus(removedId)).toBe(ListingStatus.Removed);
		expect(await listingStatus(draftId)).toBe(ListingStatus.Draft);
		const restoredCart = await (await buyer.request("/api/cart")).json<Cart>();
		expect(restoredCart.cart.purchasableCount).toBe(1);
	});

	it("stay hidden when staff put one back on sale during the suspension, until the suspension is lifted", async () => {
		const staff = await staffMember("Oakley");
		const seller = await shop("Perry");
		const reporter = await signUp("Quinn");
		await reporter.request(`/api/listings/${seller.listingId}/reports`, { method: "POST", body: { reason: ReportReason.Other } });
		const reportId = () => openReportId(staff, seller.listingId);
		await staff.post(`/api/admin/reports/${await reportId()}/takedown`, { statementOfReasons: REASON });
		await seller.client.request(`/api/listings/${seller.listingId}/appeal`, { method: "POST", body: { note: "It is a genuine pedal." } });
		await suspend(staff, seller.userId);
		staff.sent.length = 0;

		const restored = await staff.post(`/api/admin/reports/${await reportId()}/restore`, { note: "Genuine, allowed." });

		expect(restored.status).toBe(200);
		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(404);
		expect(staff.sent).toEqual([]);
		await lift(staff, seller.userId);
		expect((await anonymous(`/api/listings/${seller.listingId}`)).status).toBe(200);
	});
});

interface Sale {
	readonly db: Database;
	readonly payments: FakePayments;
	readonly orderId: string;
	readonly subOrderId: string;
	readonly sessionId: string;
	readonly buyerId: string;
	readonly sellerUserId: string;
	readonly staffId: string;
	status(): Promise<SubOrderStatus | undefined>;
	pay(): Promise<void>;
	ship(): Promise<void>;
	suspendSeller(): ReturnType<typeof suspendAccount>;
	liftSeller(): ReturnType<typeof liftSuspension>;
}

async function sale(run: (sale: Sale) => Promise<void>): Promise<void> {
	await withDatabase(env.DB.connectionString, async (db) => {
		const seller = await newSeller(db, "Kiln and Clay");
		const buyerId = await newUser(db);
		const staffId = await newUser(db);
		const listingId = await newListing(db, seller.sellerId, "Hand-thrown stoneware mug", PRICE, SHIPPING);
		const payments = fakePayments();
		const started = await startCheckout(db, env.LISTING, payments, {
			buyerId,
			listingIds: [listingId],
			successUrl: (orderId) => `${BASE_URL}/orders/${orderId}`,
			cancelUrl: (orderId) => `${BASE_URL}/orders/${orderId}`,
		});
		const sessionId = started.url.replace("https://pay.example/", "");
		const subOrder = (await findOrderDetails(db, started.orderId))?.subOrders[0];
		if (!subOrder) throw new Error("sub-order was not created");
		const scheduler = fakeScheduler();

		await run({
			db,
			payments,
			orderId: started.orderId,
			subOrderId: subOrder.id,
			sessionId,
			buyerId,
			sellerUserId: seller.userId,
			staffId,
			status: async () => (await findSubOrderContext(db, subOrder.id))?.subOrder.status,
			async pay() {
				payments.pay(sessionId);
				await settleCheckout(db, env.LISTING, env.CART, payments, sessionId);
			},
			ship: () =>
				markShipped(db, scheduler, null, { sellerUserId: seller.userId, subOrderId: subOrder.id, trackingNumber: "1Z999" }),
			suspendSeller: () =>
				suspendAccount(db, env.LISTING, payments, {
					adminId: staffId,
					userId: seller.userId,
					statementOfReasons: REASON,
					isStaff: NOBODY_IS_STAFF,
				}),
			liftSeller: () => liftSuspension(db, { adminId: staffId, userId: seller.userId, note: LIFT_NOTE }, new Date()),
		});
	});
}

describe("a suspended seller's orders", () => {
	it("holds a payout that falls due for staff, and pays it on the next sweep after the suspension is lifted", async () => {
		await sale(async (s) => {
			await s.pay();
			await s.ship();
			await s.suspendSeller();
			const scheduler = fakeScheduler();

			await confirmDelivery(s.db, s.payments, scheduler, { buyerId: s.buyerId, subOrderId: s.subOrderId });
			expect(await payOutIfDue(s.db, s.payments, s.subOrderId)).toBe(DuePayoutOutcome.HeldForStaff);
			await payDueSubOrders(s.db, s.payments, new Date());

			expect(await s.status()).toBe(SubOrderStatus.Delivered);
			expect(s.payments.transfers.filter((transfer) => transfer.orderId === s.orderId)).toEqual([]);
			expect(scheduler.delivered).toHaveLength(1);
			const held = (await viewHeldPayouts(s.db, new Date())).find((payout) => payout.subOrderId === s.subOrderId);
			expect(held).toMatchObject({ reason: HeldPayoutReason.SellerSuspended, sellerName: "Kiln and Clay" });

			await s.liftSeller();
			expect((await viewHeldPayouts(s.db, new Date())).map((payout) => payout.subOrderId)).not.toContain(s.subOrderId);
			await payDueSubOrders(s.db, s.payments, new Date());
			expect(await s.status()).toBe(SubOrderStatus.PaidOut);
		});
	});

	it("lets staff release a held payout to the seller while the account is still suspended", async () => {
		await sale(async (s) => {
			await s.pay();
			await s.ship();
			await s.suspendSeller();
			await confirmDelivery(s.db, s.payments, fakeScheduler(), { buyerId: s.buyerId, subOrderId: s.subOrderId });

			await releaseHeldPayout(s.db, s.payments, s.subOrderId);

			expect(await s.status()).toBe(SubOrderStatus.PaidOut);
			expect(s.payments.transfers.map((transfer) => transfer.orderId)).toEqual([s.orderId]);
		});
	});

	it("refunds a paid order the seller had not shipped and tells the buyer", async () => {
		await sale(async (s) => {
			await s.pay();

			const outcome = await s.suspendSeller();

			expect(outcome).toMatchObject({ refundedSubOrderIds: [s.subOrderId], refundsPending: 0 });
			expect(await s.status()).toBe(SubOrderStatus.Refunded);
			expect(s.payments.refunds).toEqual([
				expect.objectContaining({ chargeId: `ch_fake_${s.orderId}`, amountMinorUnits: PRICE + SHIPPING }),
			]);
			const { sent, mailer } = outbox();
			await notifyUnshippedOrderRefunded(s.db, mailer, s.subOrderId, BASE_URL);
			expect(sent).toHaveLength(1);
			expect(sent[0]).toMatchObject({ to: `${s.buyerId}@example.com`, subject: "Your order from Kiln and Clay was refunded" });
			expect(sent[0]?.text).toContain("We refunded $38.00");
			expect(sent[0]?.text).toContain("Hand-thrown stoneware mug");
			expect(sent[0]?.text).toContain(`${BASE_URL}/orders/${s.orderId}`);
		});
	});

	it("still suspends when a refund fails, and the hourly sweep finishes the refund", async () => {
		await sale(async (s) => {
			await s.pay();
			s.payments.failNextRefund = true;

			const outcome = await s.suspendSeller();

			expect(outcome).toMatchObject({ refundedSubOrderIds: [], refundsPending: 1 });
			expect(await s.status()).toBe(SubOrderStatus.Refunding);
			const { sent, mailer } = outbox();
			await refundSuspendedSellerOrders(s.db, s.payments, mailer, BASE_URL);
			expect(await s.status()).toBe(SubOrderStatus.Refunded);
			expect(sent.filter((message) => message.to === `${s.buyerId}@example.com`)).toHaveLength(1);
		});
	});

	it("finishes a refund that failed at suspension even when the suspension is lifted before the retry", async () => {
		await sale(async (s) => {
			await s.pay();
			s.payments.failNextRefund = true;
			await s.suspendSeller();
			expect(await s.status()).toBe(SubOrderStatus.Refunding);
			await s.liftSeller();

			const { sent, mailer } = outbox();
			await refundSuspendedSellerOrders(s.db, s.payments, mailer, BASE_URL);

			expect(await s.status()).toBe(SubOrderStatus.Refunded);
			expect(s.payments.refunds.filter((refund) => refund.chargeId === `ch_fake_${s.orderId}`)).toEqual([
				expect.objectContaining({ amountMinorUnits: PRICE + SHIPPING }),
			]);
			expect(sent.filter((message) => message.to === `${s.buyerId}@example.com`)).toHaveLength(1);
		});
	});

	it("leaves a paid order with the seller once the suspension is lifted, so they can ship it", async () => {
		await sale(async (s) => {
			await s.suspendSeller();
			await s.pay();
			await s.liftSeller();

			await refundSuspendedSellerOrders(s.db, s.payments, null, BASE_URL);

			expect(await s.status()).toBe(SubOrderStatus.Paid);
			await s.ship();
			expect(await s.status()).toBe(SubOrderStatus.Shipped);
		});
	});

	it("refunds a payment that completes after the seller was suspended", async () => {
		await sale(async (s) => {
			await s.suspendSeller();
			await s.pay();
			expect(await s.status()).toBe(SubOrderStatus.Paid);

			await refundSuspendedSellerOrders(s.db, s.payments, null, BASE_URL);

			expect(await s.status()).toBe(SubOrderStatus.Refunded);
		});
	});

	it("leaves an order the seller already shipped to finish for the buyer", async () => {
		await sale(async (s) => {
			await s.pay();
			await s.ship();

			const outcome = await s.suspendSeller();

			expect(outcome).toMatchObject({ refundedSubOrderIds: [], refundsPending: 0 });
			expect(await s.status()).toBe(SubOrderStatus.Shipped);
			expect(s.payments.refunds).toEqual([]);
		});
	});

	it("cancels a checkout the suspended person had open as a buyer", async () => {
		await sale(async (s) => {
			await suspendAccount(s.db, env.LISTING, s.payments, {
				adminId: s.staffId,
				userId: s.buyerId,
				statementOfReasons: REASON,
				isStaff: NOBODY_IS_STAFF,
			});

			expect(s.payments.expired).toEqual([s.sessionId]);
			expect((await findOrderDetails(s.db, s.orderId))?.order.status).toBe(OrderStatus.Cancelled);
		});
	});
});

describe("emails about a suspension", () => {
	it("tells a person their account was suspended, with the reason, and when the suspension is lifted", async () => {
		const staff = await staffMember("Reese");
		const person = await signUp("Sage");
		const personId = await userId(person);

		await suspend(staff, personId);
		await lift(staff, personId);

		expect(staff.sent.map((message) => [message.to, message.subject])).toEqual([
			[person.email, "Your Krimsy account has been suspended"],
			[person.email, "Your Krimsy account suspension has been lifted"],
		]);
		expect(staff.sent[0]?.text).toContain(`Reason: ${REASON}`);
		expect(staff.sent[0]?.text).toContain("reply to this email");
		expect(staff.sent[1]?.text).toContain("You can sign in again");
		expect(staff.sent[1]?.text).not.toContain(LIFT_NOTE);
	});

	it("suspends and lifts even when the email cannot be sent", async () => {
		const staff = await staffMember("Arlo");
		const person = await signUp("Bryn");
		const personId = await userId(person);

		const suspended = await staff.post(`/api/admin/accounts/${personId}/suspend`, { statementOfReasons: REASON }, UNREACHABLE_EMAIL);
		expect(suspended.status).toBe(200);
		expect((await person.request("/api/me")).status).toBe(401);
		const lifted = await staff.post(`/api/admin/accounts/${personId}/lift-suspension`, { note: LIFT_NOTE }, UNREACHABLE_EMAIL);
		expect(lifted.status).toBe(200);
		expect((await find(staff, person.email)).suspension).toBeNull();
	});
});

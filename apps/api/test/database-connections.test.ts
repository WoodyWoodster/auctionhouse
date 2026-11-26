import { findSubOrderContext, withDatabase } from "@auctionhouse/db";
import { SubOrderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { createStripe } from "../src/stripe/client";
import { refundUnshippedOrdersOfSuspendedSellers, suspendAccount } from "../src/use-cases/account-suspension";
import { notifyUnshippedOrderRefunded } from "../src/use-cases/notifications";
import { newListing, newSeller } from "./cart-fixtures";
import { signEasyPostPayload } from "./easypost-signature";
import { anonymous, type BindingOverrides, signUp, type TestClient, visitor } from "./helpers";
import { BASE_URL, outbox, type StaffMember, staffMember, UNREACHABLE_EMAIL, userId } from "./moderation-fixtures";
import { newPayableSeller, newUser, openShop } from "./shop-sales";
import { TEST_DATABASE_NAME } from "./test-database";

const ROUNDS = 20;
const SETTLE_TIMEOUT_MS = 2_000;
const MANY_REQUESTS_TIMEOUT_MS = 30_000;
const APPLICATION_NAME = `connection-check-${crypto.randomUUID()}`;
const SUSPENSION_REASON = "Repeatedly listed counterfeit goods after two warnings from staff.";
const LIFT_NOTE = "Seller sent proof of authenticity for every item.";
const MCP_HEADERS = {
	"content-type": "application/json",
	accept: "application/json, text/event-stream",
	host: "localhost",
};

function labelled(connectionString: string, database?: string): { connectionString: string } {
	const url = new URL(connectionString);
	url.searchParams.set("application_name", APPLICATION_NAME);
	if (database !== undefined) {
		url.pathname = `/${database}`;
	}
	return { connectionString: url.toString() };
}

const PRIMARY = labelled(env.DB.connectionString);
const LABELLED: BindingOverrides = { DB: PRIMARY, DB_READ: labelled(env.DB_READ.connectionString) };
const UNREACHABLE = labelled(env.DB.connectionString, `missing_${crypto.randomUUID().replaceAll("-", "")}`);

function openConnections(): Promise<number> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const found = await db.execute<{ open: number }>(
			`select count(*)::int as open from pg_stat_activity where application_name = '${APPLICATION_NAME}'`,
		);
		return found.rows[0]?.open ?? Number.NaN;
	});
}

async function expectAllClosed(): Promise<void> {
	await expect.poll(openConnections, { timeout: SETTLE_TIMEOUT_MS, message: "connections left open" }).toBe(0);
}

async function activeListing(): Promise<string> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const seller = await newSeller(db, "Connection Check Shop");
		return newListing(db, seller.sellerId, "Enamel pin", 900, 300);
	});
}

function callTool(name: string, args: object): Promise<Response> {
	const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
	return anonymous("http://localhost/api/mcp", { method: "POST", headers: MCP_HEADERS, body, bindings: LABELLED });
}

async function stripeEvent(id: string): Promise<Response> {
	const body = JSON.stringify({ id, object: "event", type: "customer.created" });
	const signature = await createStripe(env).webhooks.generateTestHeaderStringAsync({
		payload: body,
		secret: env.STRIPE_WEBHOOK_SECRET,
	});
	return anonymous("/api/webhooks/stripe", {
		method: "POST",
		headers: { "stripe-signature": signature },
		body,
		bindings: LABELLED,
	});
}

async function carrierDelivery(): Promise<Response> {
	const body = JSON.stringify({
		description: "tracker.updated",
		result: { id: `trk_${crypto.randomUUID()}`, status: "delivered", tracking_details: [] },
	});
	return anonymous("/api/webhooks/easypost", {
		method: "POST",
		headers: { "x-hmac-signature": await signEasyPostPayload(body, env.EASYPOST_WEBHOOK_SECRET) },
		body,
		bindings: LABELLED,
	});
}

async function everyKindOfRequest(member: TestClient, listingId: string): Promise<number[]> {
	const cartStorageDown = { ...LABELLED, CART: {} };
	const responses = [
		await anonymous("/api/catalogue", { bindings: LABELLED }),
		await anonymous(`/api/listings/${listingId}`, { bindings: LABELLED }),
		await anonymous(`/api/listings/${listingId}`, { bindings: { ...LABELLED, DB: UNREACHABLE } }),
		await anonymous(`/api/listings/${crypto.randomUUID()}`, { bindings: LABELLED }),
		await anonymous("/api/sellers/me", { bindings: LABELLED }),
		await member.requestAs(LABELLED, "/api/auth/get-session"),
		await member.requestAs(LABELLED, "/api/me"),
		await member.requestAs(LABELLED, "/api/cart/items", { method: "POST", body: { listingId } }),
		await member.requestAs(LABELLED, "/api/listings", { method: "POST", body: { title: "x" } }),
		await member.requestAs(LABELLED, `/api/listings/${crypto.randomUUID()}/publish`, { method: "POST" }),
		await member.requestAs(cartStorageDown, "/api/cart"),
		await callTool("get_listing", { id: listingId }),
		await callTool("get_listing", { id: crypto.randomUUID() }),
		await stripeEvent(`evt_connection_check_${crypto.randomUUID()}`),
		await carrierDelivery(),
	];
	await Promise.all(responses.map((response) => response.body?.cancel()));
	return responses.map((response) => response.status);
}

async function everyKindOfStaffRequest(staff: StaffMember, target: TestClient, targetId: string): Promise<number[]> {
	const asStaff = { ...LABELLED, ADMIN_USER_IDS: staff.id };
	const account = `/api/admin/accounts/${targetId}`;
	const responses = [
		await staff.client.requestAs(asStaff, "/api/admin/accounts-to-review"),
		await staff.post("/api/admin/accounts/find", { email: target.email }, LABELLED),
		await staff.post("/api/admin/accounts/find", { email: `nobody-${crypto.randomUUID()}@example.com` }, LABELLED),
		await staff.post(`${account}/suspend`, { statementOfReasons: SUSPENSION_REASON }, LABELLED),
		await staff.post(`${account}/suspend`, { statementOfReasons: SUSPENSION_REASON }, LABELLED),
		await visitor().requestAs(LABELLED, "/api/auth/sign-in/email", {
			method: "POST",
			body: { email: target.email, password: target.password },
		}),
		await staff.client.requestAs(asStaff, "/api/admin/held-sub-orders"),
		await staff.client.requestAs(asStaff, "/api/admin/seller-debts"),
		await staff.post(`${account}/lift-suspension`, { note: LIFT_NOTE }, { ...LABELLED, ...UNREACHABLE_EMAIL }),
		await staff.post(`${account}/lift-suspension`, { note: LIFT_NOTE }, LABELLED),
	];
	await Promise.all(responses.map((response) => response.body?.cancel()));
	return responses.map((response) => response.status);
}

function databaseBehind(binding: Hyperdrive): Promise<string | undefined> {
	return withDatabase(binding.connectionString, async (db) => {
		const found = await db.execute<{ name: string }>("select current_database() as name");
		return found.rows[0]?.name;
	});
}

describe("test database", () => {
	it("is the tests' own database, apart from the one local development uses", async () => {
		expect(await databaseBehind(env.DB)).toBe(TEST_DATABASE_NAME);
		expect(await databaseBehind(env.DB_READ)).toBe(TEST_DATABASE_NAME);
	});
});

describe("database connections", () => {
	it("holds a connection only while the work that opened it is running", async () => {
		await withDatabase(PRIMARY.connectionString, async () => {
			expect(await openConnections()).toBe(1);
		});
		await expectAllClosed();
	});

	it("closes the connection when the work fails or the database cannot be reached", async () => {
		const failed = withDatabase(PRIMARY.connectionString, () => Promise.reject(new Error("work failed")));
		await expect(failed).rejects.toThrow("work failed");
		await expect(withDatabase(UNREACHABLE.connectionString, async () => "reached")).rejects.toThrow("does not exist");
		await expectAllClosed();
	});

	it("leaves no connection open after many requests of every kind, including ones that fail", async () => {
		const member = await signUp("Con");
		const listingId = await activeListing();

		for (let round = 0; round < ROUNDS; round++) {
			expect(await everyKindOfRequest(member, listingId), `round ${round}`).toEqual([
				200, 200, 200, 404, 401, 200, 200, 201, 400, 403, 500, 200, 200, 200, 200,
			]);
		}

		await expectAllClosed();
	}, MANY_REQUESTS_TIMEOUT_MS);

	it("leaves no connection open after staff suspend and reinstate an account many times, emails included", async () => {
		const staff = await staffMember("Sam");
		const target = await signUp("Tess");
		const targetId = await userId(target);

		for (let round = 0; round < ROUNDS; round++) {
			expect(await everyKindOfStaffRequest(staff, target, targetId), `round ${round}`).toEqual([
				200, 200, 404, 200, 409, 403, 200, 200, 200, 409,
			]);
		}

		expect(staff.sent).toHaveLength(ROUNDS);
		await expectAllClosed();
	}, MANY_REQUESTS_TIMEOUT_MS);

	it("holds one connection while a suspended seller's unshipped order is refunded and the buyer is told", async () => {
		const sale = await withDatabase(env.DB.connectionString, async (db) => {
			const shop = openShop(db, await newPayableSeller(db));
			const unshipped = await shop.sell();
			shop.payments.failNextRefund = true;
			await suspendAccount(db, env.LISTING, shop.payments, {
				adminId: await newUser(db),
				userId: shop.sellerUserId,
				statementOfReasons: SUSPENSION_REASON,
				isStaff: () => false,
			});
			return { payments: shop.payments, sellerUserId: shop.sellerUserId, subOrderId: unshipped.subOrderId };
		});

		const status = await withDatabase(PRIMARY.connectionString, async (db) => {
			const refunds = await refundUnshippedOrdersOfSuspendedSellers(db, sale.payments, sale.sellerUserId);
			for (const subOrderId of refunds.refundedSubOrderIds) {
				await notifyUnshippedOrderRefunded(db, outbox().mailer, subOrderId, BASE_URL);
			}
			expect(await openConnections()).toBe(1);
			return (await findSubOrderContext(db, sale.subOrderId))?.subOrder.status;
		});

		expect(status).toBe(SubOrderStatus.Refunded);
		await expectAllClosed();
	});
});

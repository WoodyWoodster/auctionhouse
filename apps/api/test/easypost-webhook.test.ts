import { findSubOrderContext, schema, withDatabase } from "@auctionhouse/db";
import { Currency, DeliverySource, OrderStatus, Region, SubOrderStatus, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";

const SIGNATURE_PREFIX = "hmac-sha256-hex=";

async function sign(payload: string, secret: string): Promise<string> {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
	return SIGNATURE_PREFIX + [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function deliver(payload: string, signature?: string): Promise<Response> {
	return app.request(
		"/api/webhooks/easypost",
		{ method: "POST", headers: signature ? { "x-hmac-signature": signature } : {}, body: payload },
		env,
	);
}

async function shippedSubOrder(carrierTrackerId: string): Promise<string> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const sellerUserId = crypto.randomUUID();
		const buyerId = crypto.randomUUID();
		await db.insert(schema.user).values([
			{ id: sellerUserId, name: "Seller", email: `${sellerUserId}@example.com` },
			{ id: buyerId, name: "Buyer", email: `${buyerId}@example.com` },
		]);
		const [seller] = await db
			.insert(schema.seller)
			.values({ userId: sellerUserId, displayName: "Kiln and Clay", region: Region.US, traderStatus: TraderStatus.Private })
			.returning({ id: schema.seller.id });
		const [order] = await db
			.insert(schema.order)
			.values({
				buyerId,
				status: OrderStatus.Paid,
				currency: Currency.USD,
				totalMinorUnits: 3800,
				shippingPostalCode: BUYER_POSTAL_CODE,
			})
			.returning({ id: schema.order.id });
		if (!seller || !order) throw new Error("fixture was not created");
		const [subOrder] = await db
			.insert(schema.subOrder)
			.values({
				orderId: order.id,
				sellerId: seller.id,
				status: SubOrderStatus.Shipped,
				itemsMinorUnits: 3200,
				shippingMinorUnits: 600,
				commissionMinorUnits: 266,
				sellerTransferMinorUnits: 3534,
				trackingNumber: "EZ1000000001",
				carrierTrackerId,
				shippedAt: new Date(),
			})
			.returning({ id: schema.subOrder.id });
		if (!subOrder) throw new Error("sub-order was not created");
		return subOrder.id;
	});
}

const BUYER_POSTAL_CODE = "98501";

function event(trackerId: string, status: string, delivery: { zip?: string; at?: Date } = {}): string {
	return JSON.stringify({
		description: "tracker.updated",
		result: {
			id: trackerId,
			status,
			tracking_details: [
				{ status: "in_transit", datetime: new Date().toISOString(), tracking_location: { zip: "97201" } },
				{
					status,
					datetime: (delivery.at ?? new Date(Date.now() + 86_400_000)).toISOString(),
					tracking_location: delivery.zip === undefined ? {} : { zip: delivery.zip },
				},
			],
		},
	});
}

function subOrderOf(subOrderId: string) {
	return withDatabase(env.DB.connectionString, async (db) => (await findSubOrderContext(db, subOrderId))?.subOrder);
}

describe("carrier delivery webhook", () => {
	it("marks the order delivered by the carrier when a signed delivery notice arrives", async () => {
		const trackerId = `trk_${crypto.randomUUID()}`;
		const subOrderId = await shippedSubOrder(trackerId);

		const inTransit = event(trackerId, "in_transit");
		expect((await deliver(inTransit, await sign(inTransit, env.EASYPOST_WEBHOOK_SECRET))).status).toBe(200);
		expect((await subOrderOf(subOrderId))?.status).toBe(SubOrderStatus.Shipped);

		const delivered = event(trackerId, "delivered", { zip: "98501-1234" });
		expect((await deliver(delivered, await sign(delivered, env.EASYPOST_WEBHOOK_SECRET))).status).toBe(200);
		expect(await subOrderOf(subOrderId)).toMatchObject({
			status: SubOrderStatus.Delivered,
			deliverySource: DeliverySource.Carrier,
		});
	});

	it("does not accept a delivery to another postcode, with no postcode, or dated before shipping as proof", async () => {
		const trackerId = `trk_${crypto.randomUUID()}`;
		const subOrderId = await shippedSubOrder(trackerId);
		const notProof = [
			event(trackerId, "delivered", { zip: "10001" }),
			event(trackerId, "delivered"),
			event(trackerId, "delivered", { zip: BUYER_POSTAL_CODE, at: new Date(Date.now() - 30 * 86_400_000) }),
		];
		for (const payload of notProof) {
			expect((await deliver(payload, await sign(payload, env.EASYPOST_WEBHOOK_SECRET))).status).toBe(200);
			expect((await subOrderOf(subOrderId))?.status).toBe(SubOrderStatus.Shipped);
		}
	});

	it("rejects a notice that is unsigned or signed with the wrong secret", async () => {
		const trackerId = `trk_${crypto.randomUUID()}`;
		const subOrderId = await shippedSubOrder(trackerId);
		const delivered = event(trackerId, "delivered", { zip: BUYER_POSTAL_CODE });

		expect((await deliver(delivered)).status).toBe(400);
		expect((await deliver(delivered, await sign(delivered, "another-secret"))).status).toBe(400);
		expect((await deliver(`${delivered} `, await sign(delivered, env.EASYPOST_WEBHOOK_SECRET))).status).toBe(400);
		expect((await subOrderOf(subOrderId))?.status).toBe(SubOrderStatus.Shipped);
	});
});

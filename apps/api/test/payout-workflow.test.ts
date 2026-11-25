import { findSubOrderContext, schema, withDatabase } from "@auctionhouse/db";
import { Currency, DeliverySource, ListingCondition, ListingStatus, OrderStatus, Region, SubOrderStatus, TraderStatus } from "@auctionhouse/domain";
import { env, introspectWorkflowInstance } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { DuePayoutOutcome } from "../src/use-cases/fulfil-order";
import { DELIVERED_EVENT, PayoutStep } from "../src/workflows/payout-workflow";
import { CERAMICS_ROW } from "./fixtures";

async function shippedSubOrder(): Promise<string> {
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
		if (!seller) throw new Error("seller was not created");
		const [listing] = await db
			.insert(schema.listing)
			.values({
				sellerId: seller.id,
				title: "Stoneware mug",
				description: "Test item.",
				condition: ListingCondition.New,
				...CERAMICS_ROW,
				status: ListingStatus.Sold,
				currency: Currency.USD,
				priceMinorUnits: 3200,
				shippingMinorUnits: 600,
				quantity: 0,
			})
			.returning({ id: schema.listing.id });
		if (!listing) throw new Error("listing was not created");
		const [order] = await db
			.insert(schema.order)
			.values({ buyerId, status: OrderStatus.Paid, currency: Currency.USD, totalMinorUnits: 3800 })
			.returning({ id: schema.order.id });
		if (!order) throw new Error("order was not created");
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
				trackingNumber: "1Z999",
				shippedAt: new Date(),
			})
			.returning({ id: schema.subOrder.id });
		if (!subOrder) throw new Error("sub-order was not created");
		return subOrder.id;
	});
}

function subOrderOf(subOrderId: string) {
	return withDatabase(env.DB.connectionString, async (db) => (await findSubOrderContext(db, subOrderId))?.subOrder);
}

describe("payout workflow", () => {
	it("records a carrier delivery, waits out the problem window, then pays", async () => {
		const subOrderId = await shippedSubOrder();
		await using instance = await introspectWorkflowInstance(env.PAYOUT_WORKFLOW, subOrderId);
		await instance.modify(async (m) => {
			await m.disableSleeps();
			await m.mockEvent({ type: DELIVERED_EVENT, payload: { source: DeliverySource.Carrier } });
			await m.mockStepResult({ name: PayoutStep.PayOut }, DuePayoutOutcome.PaidOut);
		});

		await env.PAYOUT_WORKFLOW.create({ id: subOrderId, params: { subOrderId } });
		await instance.waitForStatus("complete");

		expect(await instance.getOutput()).toBe(DuePayoutOutcome.PaidOut);
		expect(await subOrderOf(subOrderId)).toMatchObject({
			status: SubOrderStatus.Delivered,
			deliverySource: DeliverySource.Carrier,
		});
	});

	it("treats an order nobody confirmed as delivered once the wait times out", async () => {
		const subOrderId = await shippedSubOrder();
		await using instance = await introspectWorkflowInstance(env.PAYOUT_WORKFLOW, subOrderId);
		await instance.modify(async (m) => {
			await m.disableSleeps();
			await m.forceEventTimeout({ name: PayoutStep.AwaitDelivery });
			await m.mockStepResult({ name: PayoutStep.PayOut }, DuePayoutOutcome.PaidOut);
		});

		await env.PAYOUT_WORKFLOW.create({ id: subOrderId, params: { subOrderId } });
		await instance.waitForStatus("complete");

		expect(await subOrderOf(subOrderId)).toMatchObject({
			status: SubOrderStatus.Delivered,
			deliverySource: DeliverySource.Timeout,
		});
	});

	it("skips the delivery record and the problem window when the buyer confirmed", async () => {
		const subOrderId = await shippedSubOrder();
		await using instance = await introspectWorkflowInstance(env.PAYOUT_WORKFLOW, subOrderId);
		await instance.modify(async (m) => {
			await m.mockEvent({ type: DELIVERED_EVENT, payload: { source: DeliverySource.Buyer } });
			await m.mockStepResult({ name: PayoutStep.PayOut }, DuePayoutOutcome.NotDue);
		});

		await env.PAYOUT_WORKFLOW.create({ id: subOrderId, params: { subOrderId } });
		await instance.waitForStatus("complete");

		expect(await instance.getOutput()).toBe(DuePayoutOutcome.NotDue);
		expect((await subOrderOf(subOrderId))?.status).toBe(SubOrderStatus.Shipped);
	});
});

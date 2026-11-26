import { withDatabase } from "@auctionhouse/db";
import { Hono } from "hono";
import {
	EASYPOST_SIGNATURE_HEADER,
	EasyPostEvent,
	EasyPostTrackerStatus,
	readEasyPostEvent,
} from "../shipping/easypost";
import { recordCarrierDelivery } from "../use-cases/fulfil-order";
import { createPayoutScheduler } from "../workflows/payout-scheduler";

export const easyPostWebhook = new Hono<{ Bindings: Env }>().post("/", async (c) => {
	const event = await readEasyPostEvent(
		await c.req.text(),
		c.req.header(EASYPOST_SIGNATURE_HEADER),
		c.env.EASYPOST_WEBHOOK_SECRET,
	);
	if (!event) {
		return c.json({ error: "invalid_signature" }, 400);
	}
	const delivered =
		event.description === EasyPostEvent.TrackerUpdated &&
		event.status === EasyPostTrackerStatus.Delivered &&
		event.trackerId !== null;
	if (delivered && event.trackerId) {
		const delivery = { trackerId: event.trackerId, deliveredAt: event.deliveredAt, postalCode: event.deliveryPostalCode };
		await withDatabase(c.env.DB.connectionString, (db) =>
			recordCarrierDelivery(db, createPayoutScheduler(c.env.PAYOUT_WORKFLOW), delivery),
		);
	}
	return c.json({ received: true });
});

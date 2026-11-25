import { beginStripeEvent, completeStripeEvent, connectDatabase } from "@auctionhouse/db";
import { Hono } from "hono";
import Stripe from "stripe";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { closeDispute, openDispute, recordExternalRefund } from "../use-cases/disputes";
import { abandonCheckout, settleCheckout } from "../use-cases/settle-checkout";

const SIGNATURE_HEADER = "stripe-signature";
const DISPUTE_WON = "won";

function stripeId(reference: string | { readonly id: string }): string {
	return typeof reference === "string" ? reference : reference.id;
}

const HandledEvent = {
	CheckoutCompleted: "checkout.session.completed",
	CheckoutAsyncPaymentSucceeded: "checkout.session.async_payment_succeeded",
	CheckoutExpired: "checkout.session.expired",
	DisputeCreated: "charge.dispute.created",
	DisputeClosed: "charge.dispute.closed",
	ChargeRefunded: "charge.refunded",
} as const;

export const stripeWebhook = new Hono<{ Bindings: Env }>().post("/", async (c) => {
	const signature = c.req.header(SIGNATURE_HEADER);
	if (!signature) {
		return c.json({ error: "missing_signature" }, 400);
	}

	const payload = await c.req.text();
	const stripe = createStripe(c.env);
	let event: Stripe.Event;
	try {
		event = await stripe.webhooks.constructEventAsync(payload, signature, c.env.STRIPE_WEBHOOK_SECRET);
	} catch (error) {
		if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
			return c.json({ error: "invalid_signature" }, 400);
		}
		throw error;
	}

	const db = await connectDatabase(c.env.DB.connectionString);
	if (!(await beginStripeEvent(db, event.id, event.type))) {
		return c.json({ received: true, id: event.id, duplicate: true });
	}

	switch (event.type) {
		case HandledEvent.CheckoutCompleted:
		case HandledEvent.CheckoutAsyncPaymentSucceeded:
			await settleCheckout(db, c.env.LISTING, c.env.CART, createStripeGateway(stripe), event.data.object.id);
			break;
		case HandledEvent.CheckoutExpired: {
			const orderId = event.data.object.client_reference_id;
			if (orderId) {
				await abandonCheckout(db, c.env.LISTING, orderId);
			}
			break;
		}
		case HandledEvent.DisputeCreated: {
			const dispute = event.data.object;
			await openDispute(db, createStripeGateway(stripe), {
				chargeId: stripeId(dispute.charge),
				disputeId: dispute.id,
				amountMinorUnits: dispute.amount,
			});
			break;
		}
		case HandledEvent.DisputeClosed: {
			const dispute = event.data.object;
			await closeDispute(db, createStripeGateway(stripe), {
				disputeId: dispute.id,
				won: dispute.status === DISPUTE_WON,
				amountMinorUnits: dispute.amount,
			});
			break;
		}
		case HandledEvent.ChargeRefunded: {
			const charge = event.data.object;
			await recordExternalRefund(db, createStripeGateway(stripe), {
				chargeId: charge.id,
				amountRefundedMinorUnits: charge.amount_refunded,
				fullyRefunded: charge.refunded,
			});
			break;
		}
	}

	await completeStripeEvent(db, event.id);
	return c.json({ received: true, id: event.id });
});

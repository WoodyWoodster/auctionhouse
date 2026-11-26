import { beginStripeEvent, completeStripeEvent, type Database, withDatabase } from "@auctionhouse/db";
import { type Context, Hono } from "hono";
import Stripe from "stripe";
import { createCloudflareMailer } from "../email/cloudflare-mailer";
import { inBackground } from "../middleware/database";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { closeDispute, openDispute, recordExternalRefund } from "../use-cases/disputes";
import { notifyOrderPaid } from "../use-cases/notifications";
import { abandonCheckout, SettlementOutcome, settleCheckout } from "../use-cases/settle-checkout";

const SIGNATURE_HEADER = "stripe-signature";
const DISPUTE_LOST = "lost";
const WON_STATUSES: readonly string[] = ["won", "warning_closed"];
const INQUIRY_STATUS_PREFIX = "warning_";

function stripeId(reference: string | { readonly id: string }): string {
	return typeof reference === "string" ? reference : reference.id;
}

const HandledEvent = {
	CheckoutCompleted: "checkout.session.completed",
	CheckoutAsyncPaymentSucceeded: "checkout.session.async_payment_succeeded",
	CheckoutExpired: "checkout.session.expired",
	DisputeCreated: "charge.dispute.created",
	DisputeFundsWithdrawn: "charge.dispute.funds_withdrawn",
	DisputeClosed: "charge.dispute.closed",
	ChargeRefunded: "charge.refunded",
} as const;

type WebhookContext = Context<{ Bindings: Env }>;

async function handleEvent(c: WebhookContext, db: Database, stripe: Stripe, event: Stripe.Event): Promise<void> {
	switch (event.type) {
		case HandledEvent.CheckoutCompleted:
		case HandledEvent.CheckoutAsyncPaymentSucceeded: {
			const session = event.data.object;
			const outcome = await settleCheckout(db, c.env.LISTING, c.env.CART, createStripeGateway(stripe), session.id);
			const mailer = createCloudflareMailer(c.env);
			const orderId = session.client_reference_id;
			if (outcome === SettlementOutcome.Settled && mailer && orderId) {
				inBackground(c, (backgroundDb) => notifyOrderPaid(backgroundDb, mailer, orderId, c.env.BETTER_AUTH_URL));
			}
			break;
		}
		case HandledEvent.CheckoutExpired: {
			const orderId = event.data.object.client_reference_id;
			if (orderId) {
				await abandonCheckout(db, c.env.LISTING, orderId);
			}
			break;
		}
		case HandledEvent.DisputeCreated:
		case HandledEvent.DisputeFundsWithdrawn: {
			const dispute = event.data.object;
			await openDispute(db, createStripeGateway(stripe), {
				chargeId: stripeId(dispute.charge),
				disputeId: dispute.id,
				amountMinorUnits: dispute.amount,
				fundsWithdrawn:
					event.type === HandledEvent.DisputeFundsWithdrawn || !dispute.status.startsWith(INQUIRY_STATUS_PREFIX),
			});
			break;
		}
		case HandledEvent.DisputeClosed: {
			const dispute = event.data.object;
			const won = WON_STATUSES.includes(dispute.status);
			if (won || dispute.status === DISPUTE_LOST) {
				await closeDispute(db, createStripeGateway(stripe), {
					chargeId: stripeId(dispute.charge),
					disputeId: dispute.id,
					amountMinorUnits: dispute.amount,
					won,
				});
			}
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
}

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

	const handled = await withDatabase(c.env.DB.connectionString, async (db) => {
		if (!(await beginStripeEvent(db, event.id, event.type))) {
			return false;
		}
		await handleEvent(c, db, stripe, event);
		await completeStripeEvent(db, event.id);
		return true;
	});
	return c.json({ received: true, id: event.id, ...(handled ? {} : { duplicate: true }) });
});

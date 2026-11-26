import { type Database, withDatabase } from "@auctionhouse/db";
import { app } from "./app";
import { createCloudflareMailer } from "./email/cloudflare-mailer";
import { createStripe } from "./stripe/client";
import { createStripeGateway } from "./stripe/gateway";
import { refundSuspendedSellerOrders } from "./use-cases/account-suspension";
import { payDueSubOrders } from "./use-cases/pay-due-sub-orders";
import { previousDay, reconcileLedger } from "./use-cases/reconcile-ledger";

const RECONCILIATION_CRON = "41 9 * * *";

export { CartDO } from "./durable-objects/cart-do";
export { ListingDO } from "./durable-objects/listing-do";
export { PayoutWorkflow } from "./workflows/payout-workflow";

async function runScheduled(db: Database, controller: ScheduledController, env: Env): Promise<void> {
	const payments = createStripeGateway(createStripe(env));
	const now = new Date(controller.scheduledTime);
	if (controller.cron === RECONCILIATION_CRON) {
		await reconcileLedger(db, payments, previousDay(now));
		return;
	}
	const sweep = await payDueSubOrders(db, payments, now);
	console.log(JSON.stringify({ message: "due_payout_sweep", ...sweep }));
	const refunds = await refundSuspendedSellerOrders(db, payments, createCloudflareMailer(env), env.BETTER_AUTH_URL);
	console.log(JSON.stringify({ message: "suspended_seller_refund_sweep", ...refunds }));
}

export default {
	fetch: app.fetch,
	async scheduled(controller, env) {
		await withDatabase(env.DB.connectionString, (db) => runScheduled(db, controller, env));
	},
} satisfies ExportedHandler<Env>;

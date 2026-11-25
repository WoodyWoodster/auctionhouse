import { connectDatabase } from "@auctionhouse/db";
import { app } from "./app";
import { createStripe } from "./stripe/client";
import { createStripeGateway } from "./stripe/gateway";
import { payDueSubOrders } from "./use-cases/pay-due-sub-orders";
import { previousDay, reconcileLedger } from "./use-cases/reconcile-ledger";

const RECONCILIATION_CRON = "41 9 * * *";

export { CartDO } from "./durable-objects/cart-do";
export { ListingDO } from "./durable-objects/listing-do";
export { PayoutWorkflow } from "./workflows/payout-workflow";

export default {
	fetch: app.fetch,
	async scheduled(controller, env) {
		const db = await connectDatabase(env.DB.connectionString);
		const payments = createStripeGateway(createStripe(env));
		const now = new Date(controller.scheduledTime);
		if (controller.cron === RECONCILIATION_CRON) {
			await reconcileLedger(db, payments, previousDay(now));
			return;
		}
		const sweep = await payDueSubOrders(db, payments, now);
		console.log(JSON.stringify({ message: "due_payout_sweep", ...sweep }));
	},
} satisfies ExportedHandler<Env>;

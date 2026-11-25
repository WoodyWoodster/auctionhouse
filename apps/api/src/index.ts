import { connectDatabase } from "@auctionhouse/db";
import { app } from "./app";
import { createStripe } from "./stripe/client";
import { createStripeGateway } from "./stripe/gateway";
import { payDueSubOrders } from "./use-cases/pay-due-sub-orders";

export { CartDO } from "./durable-objects/cart-do";
export { ListingDO } from "./durable-objects/listing-do";
export { PayoutWorkflow } from "./workflows/payout-workflow";

export default {
	fetch: app.fetch,
	async scheduled(controller, env) {
		const db = await connectDatabase(env.DB.connectionString);
		const sweep = await payDueSubOrders(db, createStripeGateway(createStripe(env)), new Date(controller.scheduledTime));
		console.log(JSON.stringify({ message: "due_payout_sweep", ...sweep }));
	},
} satisfies ExportedHandler<Env>;

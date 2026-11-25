import { connectDatabase } from "@auctionhouse/db";
import { AUTO_DELIVERY_DAYS, DeliverySource, PROBLEM_WINDOW_DAYS } from "@auctionhouse/domain";
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { type DuePayoutOutcome, payOutIfDue, recordDelivery } from "../use-cases/fulfil-order";

export const DELIVERED_EVENT = "delivered";

export interface PayoutParams {
	readonly subOrderId: string;
}

export interface DeliveredPayload {
	readonly source: DeliverySource;
}

export const PayoutStep = {
	AwaitDelivery: "wait for delivery",
	RecordDelivery: "record delivery",
	ProblemWindow: "wait for problem reports",
	PayOut: "pay the seller",
} as const;

const PAYOUT_RETRIES = { limit: 8, delay: "10 minutes", backoff: "exponential" } as const;

export class PayoutWorkflow extends WorkflowEntrypoint<Env, PayoutParams> {
	override async run(event: WorkflowEvent<PayoutParams>, step: WorkflowStep): Promise<DuePayoutOutcome> {
		const { subOrderId } = event.payload;
		const source = await this.awaitDelivery(step);

		if (source !== DeliverySource.Buyer) {
			await step.do(PayoutStep.RecordDelivery, async () => {
				await recordDelivery(await connectDatabase(this.env.DB.connectionString), subOrderId, source);
			});
			await step.sleep(PayoutStep.ProblemWindow, `${PROBLEM_WINDOW_DAYS} days`);
		}

		return step.do(PayoutStep.PayOut, { retries: PAYOUT_RETRIES }, async () =>
			payOutIfDue(
				await connectDatabase(this.env.DB.connectionString),
				createStripeGateway(createStripe(this.env)),
				subOrderId,
			),
		);
	}

	private async awaitDelivery(step: WorkflowStep): Promise<DeliverySource> {
		try {
			const delivered = await step.waitForEvent<DeliveredPayload>(PayoutStep.AwaitDelivery, {
				type: DELIVERED_EVENT,
				timeout: `${AUTO_DELIVERY_DAYS} days`,
			});
			return delivered.payload.source;
		} catch {
			return DeliverySource.Timeout;
		}
	}
}

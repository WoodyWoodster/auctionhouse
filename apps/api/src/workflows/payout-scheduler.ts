import type { PayoutScheduler } from "../use-cases/ports";
import { DELIVERED_EVENT, type DeliveredPayload } from "./payout-workflow";

export function createPayoutScheduler(workflow: Env["PAYOUT_WORKFLOW"]): PayoutScheduler {
	return {
		async start(subOrderId) {
			try {
				await workflow.create({ id: subOrderId, params: { subOrderId } });
			} catch (error) {
				const existing = await workflow.get(subOrderId).catch(() => null);
				if (!existing) {
					throw error;
				}
			}
		},
		async notifyDelivered(subOrderId, source) {
			try {
				const instance = await workflow.get(subOrderId);
				const payload: DeliveredPayload = { source };
				await instance.sendEvent({ type: DELIVERED_EVENT, payload });
			} catch (error) {
				console.error(JSON.stringify({ message: "payout_workflow_notify_failed", subOrderId, error: String(error) }));
			}
		},
	};
}

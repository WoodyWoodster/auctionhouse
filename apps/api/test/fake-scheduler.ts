import type { DeliverySource } from "@auctionhouse/domain";
import type { PayoutScheduler } from "../src/use-cases/ports";

export interface FakeScheduler extends PayoutScheduler {
	readonly started: string[];
	readonly delivered: { subOrderId: string; source: DeliverySource }[];
}

export function fakeScheduler(): FakeScheduler {
	const started: string[] = [];
	const delivered: { subOrderId: string; source: DeliverySource }[] = [];
	return {
		started,
		delivered,
		async start(subOrderId) {
			started.push(subOrderId);
		},
		async notifyDelivered(subOrderId, source) {
			delivered.push({ subOrderId, source });
		},
	};
}

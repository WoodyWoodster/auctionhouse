export const DeliverySource = {
	Buyer: "buyer",
	Carrier: "carrier",
	Timeout: "timeout",
} as const;
export type DeliverySource = (typeof DeliverySource)[keyof typeof DeliverySource];

export const AUTO_DELIVERY_DAYS = 14;
export const PROBLEM_WINDOW_DAYS = 3;

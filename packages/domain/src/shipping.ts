export interface ShippingAddress {
	readonly name: string;
	readonly line1: string;
	readonly line2: string | null;
	readonly city: string;
	readonly state: string | null;
	readonly postalCode: string;
	readonly country: string;
}

export const SHIP_TO_COUNTRIES_BY_REGION = {
	US: ["US"],
	UK: ["GB"],
	EU: [],
} as const satisfies Record<string, readonly string[]>;

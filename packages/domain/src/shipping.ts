export interface ShippingAddress {
	readonly name: string;
	readonly line1: string;
	readonly line2: string | null;
	readonly city: string;
	readonly state: string | null;
	readonly postalCode: string;
	readonly country: string;
}

export interface RegionReach {
	readonly region: string;
	readonly shipToCountries: readonly string[];
}

export function regionServing<Reach extends RegionReach>(
	regions: readonly Reach[],
	country: string | null,
): Reach | undefined {
	return country === null ? undefined : regions.find((region) => region.shipToCountries.includes(country.toUpperCase()));
}

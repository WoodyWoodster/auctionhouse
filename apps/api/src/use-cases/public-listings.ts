import {
	type Catalogue,
	type Database,
	findListingById,
	type Listing,
	listListingImages,
	loadCatalogue,
} from "@auctionhouse/db";
import { type AttributeValue, attributesForCategory, type ListingCondition, ListingStatus } from "@auctionhouse/domain";
import { imagePath } from "./add-listing-image";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface PublicAttribute {
	readonly key: string;
	readonly label: string;
	readonly value: AttributeValue;
	readonly unit: string | null;
}

export interface PublicListing {
	readonly id: string;
	readonly url: string;
	readonly title: string;
	readonly description: string;
	readonly niche: { readonly id: string; readonly name: string };
	readonly category: { readonly id: string; readonly name: string };
	readonly condition: ListingCondition;
	readonly conditionLabel: string;
	readonly attributes: readonly PublicAttribute[];
	readonly currency: string;
	readonly priceMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly shopUrl: string;
	readonly imageUrls: readonly string[];
}

export function listingUrl(baseUrl: string, listingId: string): string {
	return new URL(`/listings/${listingId}`, baseUrl).toString();
}

function shopUrl(baseUrl: string, sellerId: string): string {
	return new URL(`/shop/${sellerId}`, baseUrl).toString();
}

export async function describeListings(
	db: Database,
	catalogue: Catalogue,
	listings: readonly Listing[],
	baseUrl: string,
): Promise<PublicListing[]> {
	const images = await listListingImages(
		db,
		listings.map((listing) => listing.id),
	);
	return listings.map((listing) => {
		const definitions = attributesForCategory(
			catalogue.attributes.filter((row) => row.verticalId === listing.verticalId),
			listing.categoryId,
		);
		const grade = catalogue.conditionGrades.find(
			(row) => row.verticalId === listing.verticalId && row.id === listing.conditionGrade,
		);
		return {
			id: listing.id,
			url: listingUrl(baseUrl, listing.id),
			title: listing.title,
			description: listing.description,
			niche: {
				id: listing.verticalId,
				name: catalogue.verticals.find((row) => row.id === listing.verticalId)?.name ?? listing.verticalId,
			},
			category: {
				id: listing.categoryId,
				name: catalogue.categories.find((row) => row.id === listing.categoryId)?.name ?? listing.categoryId,
			},
			condition: listing.condition,
			conditionLabel: grade?.label ?? listing.conditionGrade,
			attributes: definitions.flatMap((definition) => {
				const value = listing.attributes[definition.key];
				return value === undefined
					? []
					: [{ key: definition.key, label: definition.label, value, unit: definition.unit }];
			}),
			currency: listing.currency,
			priceMinorUnits: listing.priceMinorUnits,
			shippingMinorUnits: listing.shippingMinorUnits,
			shopUrl: shopUrl(baseUrl, listing.sellerId),
			imageUrls: images
				.filter((image) => image.listingId === listing.id)
				.map((image) => new URL(imagePath(image.storageKey), baseUrl).toString()),
		};
	});
}

export async function describeListing(db: Database, listingId: string, baseUrl: string): Promise<PublicListing> {
	const listing = await findListingById(db, listingId);
	if (!listing || listing.status !== ListingStatus.Active) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const [described] = await describeListings(db, await loadCatalogue(db), [listing], baseUrl);
	if (!described) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	return described;
}

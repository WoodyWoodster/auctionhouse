import { type Database, type Listing, listListingImages } from "@auctionhouse/db";
import { imagePath } from "../use-cases/add-listing-image";

export async function withImages(db: Database, listings: readonly Listing[]) {
	const images = await listListingImages(
		db,
		listings.map((listing) => listing.id),
	);
	return listings.map((listing) => ({
		...listing,
		images: images
			.filter((image) => image.listingId === listing.id)
			.map((image) => ({ url: imagePath(image.storageKey), position: image.position })),
	}));
}

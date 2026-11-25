import { type Database, type Listing, listListingImages } from "@auctionhouse/db";
import { imageUrl } from "./images";

export async function withImages(db: Database, listings: readonly Listing[]) {
	const images = await listListingImages(
		db,
		listings.map((listing) => listing.id),
	);
	return listings.map((listing) => ({
		...listing,
		images: images
			.filter((image) => image.listingId === listing.id)
			.map((image) => ({ url: imageUrl(image.storageKey), position: image.position })),
	}));
}

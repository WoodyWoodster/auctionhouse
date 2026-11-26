import { type Database, type Listing, type ListingImage, listListingImages } from "@auctionhouse/db";
import { imagePath } from "../use-cases/image-storage";

export function imageView(image: ListingImage) {
	return {
		url: imagePath(image.storageKey),
		position: image.position,
		width: image.width,
		height: image.height,
	};
}

export async function withImages(db: Database, listings: readonly Listing[]) {
	const images = await listListingImages(
		db,
		listings.map((listing) => listing.id),
	);
	return listings.map((listing) => ({
		...listing,
		images: images.filter((image) => image.listingId === listing.id).map(imageView),
	}));
}

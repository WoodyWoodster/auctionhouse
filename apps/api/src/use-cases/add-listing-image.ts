import {
	type Database,
	deleteListingImage,
	findListingById,
	findSellerByUserId,
	insertListingImage,
	type ListingImage,
} from "@auctionhouse/db";
import { detectImageFormat, ListingStatus, MAX_IMAGE_BYTES, MAX_IMAGES_PER_LISTING } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

const IMAGE_KEY_PREFIX = "listings";
const EDITABLE_STATUSES: readonly ListingStatus[] = [ListingStatus.Draft, ListingStatus.Active];

export function imagePath(storageKey: string): string {
	const [, listingId, file] = storageKey.split("/");
	return `/api/images/${listingId}/${file}`;
}

export function imageStorageKey(listingId: string, fileName: string): string {
	return `${IMAGE_KEY_PREFIX}/${listingId}/${fileName}`;
}

export async function addListingImage(
	db: Database,
	bucket: R2Bucket,
	input: { readonly userId: string; readonly listingId: string; readonly bytes: Uint8Array },
): Promise<ListingImage> {
	if (input.bytes.byteLength > MAX_IMAGE_BYTES) {
		throw new UseCaseError(UseCaseErrorCode.ImageTooLarge);
	}
	const format = detectImageFormat(input.bytes);
	if (!format) {
		throw new UseCaseError(UseCaseErrorCode.ImageTypeUnsupported);
	}

	const seller = await findSellerByUserId(db, input.userId);
	const listing = await findListingById(db, input.listingId);
	if (!seller || !listing || listing.sellerId !== seller.id || !EDITABLE_STATUSES.includes(listing.status)) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}

	const storageKey = imageStorageKey(listing.id, `${crypto.randomUUID()}.${format.extension}`);
	await bucket.put(storageKey, input.bytes, { httpMetadata: { contentType: format.contentType } });
	const image = await insertListingImage(db, {
		listingId: listing.id,
		storageKey,
		maxImages: MAX_IMAGES_PER_LISTING,
	});
	if (!image) {
		await bucket.delete(storageKey);
		throw new UseCaseError(UseCaseErrorCode.TooManyImages);
	}
	return image;
}

export async function removeListingImage(
	db: Database,
	bucket: R2Bucket,
	input: { readonly userId: string; readonly listingId: string; readonly fileName: string },
): Promise<void> {
	const seller = await findSellerByUserId(db, input.userId);
	const listing = await findListingById(db, input.listingId);
	if (!seller || !listing || listing.sellerId !== seller.id || !EDITABLE_STATUSES.includes(listing.status)) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const storageKey = imageStorageKey(listing.id, input.fileName);
	if (!(await deleteListingImage(db, listing.id, storageKey))) {
		throw new UseCaseError(UseCaseErrorCode.ImageNotFound);
	}
	await bucket.delete(storageKey);
}

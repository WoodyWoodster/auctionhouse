import {
	type Database,
	deleteListingImage,
	fillMissingListingImageDimensions,
	findListingById,
	findSellerByUserId,
	insertListingImage,
	type ListingImage,
} from "@auctionhouse/db";
import {
	detectImageFormat,
	type ImageDimensions,
	ListingStatus,
	MAX_IMAGE_BYTES,
	MAX_IMAGES_PER_LISTING,
	MIN_IMAGE_LONG_EDGE,
	meetsMinimumImageSize,
	readImageDimensions,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import { imageStorageKey, variantStorageKeys } from "./image-storage";

const EDITABLE_STATUSES: readonly ListingStatus[] = [ListingStatus.Draft, ListingStatus.Active];

function inspectUpload(bytes: Uint8Array) {
	if (bytes.byteLength > MAX_IMAGE_BYTES) {
		throw new UseCaseError(UseCaseErrorCode.ImageTooLarge);
	}
	const format = detectImageFormat(bytes);
	const dimensions = format && readImageDimensions(bytes, format);
	if (!format || !dimensions) {
		throw new UseCaseError(UseCaseErrorCode.ImageTypeUnsupported);
	}
	if (!meetsMinimumImageSize(dimensions)) {
		throw new UseCaseError(UseCaseErrorCode.ImageTooSmall, { ...dimensions, minLongEdge: MIN_IMAGE_LONG_EDGE });
	}
	return { format, dimensions };
}

export async function addListingImage(
	db: Database,
	bucket: R2Bucket,
	input: { readonly userId: string; readonly listingId: string; readonly bytes: Uint8Array },
): Promise<ListingImage> {
	const { format, dimensions } = inspectUpload(input.bytes);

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
		width: dimensions.width,
		height: dimensions.height,
		maxImages: MAX_IMAGES_PER_LISTING,
	});
	if (!image) {
		await bucket.delete(storageKey);
		throw new UseCaseError(UseCaseErrorCode.TooManyImages);
	}
	return image;
}

export async function recordMissingImageDimensions(
	db: Database,
	input: { readonly listingId: string; readonly fileName: string; readonly dimensions: ImageDimensions },
): Promise<void> {
	await fillMissingListingImageDimensions(db, {
		listingId: input.listingId,
		storageKey: imageStorageKey(input.listingId, input.fileName),
		...input.dimensions,
	});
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
	await bucket.delete([storageKey, ...variantStorageKeys(listing.id, input.fileName)]);
}

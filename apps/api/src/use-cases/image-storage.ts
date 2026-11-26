import { IMAGE_VARIANT_WIDTHS, type ImageVariantWidth } from "@auctionhouse/domain";

const IMAGE_KEY_PREFIX = "listings";
const VARIANT_KEY_PREFIX = "variants/q75";

export const VariantFormat = {
	Avif: { extension: "avif", contentType: "image/avif" },
	Webp: { extension: "webp", contentType: "image/webp" },
	Jpeg: { extension: "jpg", contentType: "image/jpeg" },
} as const;
export type VariantFormat = (typeof VariantFormat)[keyof typeof VariantFormat];

export function imagePath(storageKey: string): string {
	const [, listingId, file] = storageKey.split("/");
	return `/api/images/${listingId}/${file}`;
}

export function imageStorageKey(listingId: string, fileName: string): string {
	return `${IMAGE_KEY_PREFIX}/${listingId}/${fileName}`;
}

export function variantStorageKey(
	listingId: string,
	fileName: string,
	width: ImageVariantWidth,
	format: VariantFormat,
): string {
	return `${VARIANT_KEY_PREFIX}/${listingId}/${fileName}/${width}.${format.extension}`;
}

export function variantStorageKeys(listingId: string, fileName: string): string[] {
	return IMAGE_VARIANT_WIDTHS.flatMap((width) =>
		Object.values(VariantFormat).map((format) => variantStorageKey(listingId, fileName, width, format)),
	);
}

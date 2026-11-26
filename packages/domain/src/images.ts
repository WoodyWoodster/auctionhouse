export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_LISTING = 8;

export const ImageFormat = {
	Jpeg: { extension: "jpg", contentType: "image/jpeg" },
	Png: { extension: "png", contentType: "image/png" },
	Webp: { extension: "webp", contentType: "image/webp" },
} as const;
export type ImageFormat = (typeof ImageFormat)[keyof typeof ImageFormat];

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46];
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50];
const WEBP_SIGNATURE_OFFSET = 8;

function hasBytes(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
	return signature.every((value, index) => bytes[offset + index] === value);
}

export function detectImageFormat(bytes: Uint8Array): ImageFormat | undefined {
	if (hasBytes(bytes, JPEG_SIGNATURE)) {
		return ImageFormat.Jpeg;
	}
	if (hasBytes(bytes, PNG_SIGNATURE)) {
		return ImageFormat.Png;
	}
	if (hasBytes(bytes, RIFF_SIGNATURE) && hasBytes(bytes, WEBP_SIGNATURE, WEBP_SIGNATURE_OFFSET)) {
		return ImageFormat.Webp;
	}
	return undefined;
}

export const MIN_IMAGE_LONG_EDGE = 800;

export const IMAGE_VARIANT_WIDTHS = [160, 320, 640, 1280] as const;
export type ImageVariantWidth = (typeof IMAGE_VARIANT_WIDTHS)[number];

export function imageVariantPath(originalPath: string, width: ImageVariantWidth): string {
	const fileStart = originalPath.lastIndexOf("/");
	return `${originalPath.slice(0, fileStart)}/${width}${originalPath.slice(fileStart)}`;
}

export interface ImageDimensions {
	readonly width: number;
	readonly height: number;
}

export function meetsMinimumImageSize(dimensions: ImageDimensions): boolean {
	return Math.max(dimensions.width, dimensions.height) >= MIN_IMAGE_LONG_EDGE;
}

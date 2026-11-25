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

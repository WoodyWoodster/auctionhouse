import {
	detectImageFormat,
	type ImageDimensions,
	type ImageVariantWidth,
	readImageDimensions,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import { imageStorageKey, VariantFormat, variantStorageKey } from "./image-storage";

const FALLBACK_CONTENT_TYPE = "application/octet-stream";
const RESIZE_FIT = "scale-down";
const VARIANT_QUALITY = 75;
const NEGOTIATION_ORDER = [VariantFormat.Avif, VariantFormat.Webp] as const;

export interface ImageVariantRequest {
	readonly listingId: string;
	readonly fileName: string;
	readonly width: ImageVariantWidth;
	readonly format: VariantFormat;
}

export interface ImageVariant {
	readonly body: ReadableStream | ArrayBuffer;
	readonly contentType: string;
	readonly etag: string;
	readonly resized: boolean;
	readonly measuredOriginal: ImageDimensions | null;
}

export function negotiateVariantFormat(acceptHeader: string | undefined): VariantFormat {
	const accepted = acceptHeader?.toLowerCase() ?? "";
	return NEGOTIATION_ORDER.find((format) => accepted.includes(format.contentType)) ?? VariantFormat.Jpeg;
}

interface ResizedImage {
	readonly bytes: ArrayBuffer;
	readonly contentType: string;
}

async function resize(
	resizer: ImagesBinding,
	source: ArrayBuffer,
	request: ImageVariantRequest,
): Promise<ResizedImage | undefined> {
	try {
		const result = await resizer
			.input(new Blob([source]).stream())
			.transform({ width: request.width, fit: RESIZE_FIT })
			.output({ format: request.format.contentType, quality: VARIANT_QUALITY });
		return { bytes: await new Response(result.image()).arrayBuffer(), contentType: result.contentType() };
	} catch (error) {
		console.warn(
			JSON.stringify({
				message: "image_resize_unavailable",
				listingId: request.listingId,
				width: request.width,
				error: String(error),
			}),
		);
		return undefined;
	}
}

function measure(source: ArrayBuffer): ImageDimensions | null {
	const bytes = new Uint8Array(source);
	const format = detectImageFormat(bytes);
	return (format && readImageDimensions(bytes, format)) ?? null;
}

export async function loadImageVariant(
	bucket: R2Bucket,
	resizer: ImagesBinding,
	request: ImageVariantRequest,
): Promise<ImageVariant> {
	const originalKey = imageStorageKey(request.listingId, request.fileName);
	const variantKey = variantStorageKey(request.listingId, request.fileName, request.width, request.format);
	const [exists, stored] = await Promise.all([bucket.head(originalKey), bucket.get(variantKey)]);
	if (exists && stored) {
		return {
			body: stored.body,
			contentType: stored.httpMetadata?.contentType ?? request.format.contentType,
			etag: stored.httpEtag,
			resized: true,
			measuredOriginal: null,
		};
	}
	await stored?.body.cancel();
	const original = exists && (await bucket.get(originalKey));
	if (!original) {
		throw new UseCaseError(UseCaseErrorCode.ImageNotFound);
	}

	const source = await original.arrayBuffer();
	const originalType = original.httpMetadata?.contentType ?? FALLBACK_CONTENT_TYPE;
	const resized = await resize(resizer, source, request);
	if (!resized) {
		return { body: source, contentType: originalType, etag: original.httpEtag, resized: false, measuredOriginal: null };
	}
	const smallest =
		resized.bytes.byteLength < source.byteLength ? resized : { bytes: source, contentType: originalType };
	const saved = await bucket.put(variantKey, smallest.bytes, {
		httpMetadata: { contentType: smallest.contentType },
	});
	return {
		body: smallest.bytes,
		contentType: smallest.contentType,
		etag: saved.httpEtag,
		resized: true,
		measuredOriginal: measure(source),
	};
}

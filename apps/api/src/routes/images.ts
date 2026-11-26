import { IMAGE_VARIANT_WIDTHS } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { inBackground } from "../middleware/database";
import { recordMissingImageDimensions } from "../use-cases/add-listing-image";
import { imageStorageKey } from "../use-cases/image-storage";
import { loadImageVariant, negotiateVariantFormat } from "../use-cases/image-variants";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const UNRESIZED_CACHE = "public, max-age=300";
const FALLBACK_CONTENT_TYPE = "application/octet-stream";
const NEGOTIATED_BY = "Accept";
const UNSUPPORTED_WIDTH = "unsupported_width";

export const imageFileName = z.string().regex(/^[0-9a-f-]{36}\.(jpg|png|webp)$/);

const variantWidth = z.string().transform((segment, context) => {
	const width = IMAGE_VARIANT_WIDTHS.find((allowed) => String(allowed) === segment);
	if (width === undefined) {
		context.issues.push({ code: "custom", message: UNSUPPORTED_WIDTH, input: segment });
		return z.NEVER;
	}
	return width;
});

const imageParam = z.object({ listingId: z.uuid(), file: imageFileName });
const variantParam = imageParam.extend({ width: variantWidth });

function imageHeaders(image: { contentType: string; etag: string }, cacheControl: string): Record<string, string> {
	return {
		"content-type": image.contentType,
		"cache-control": cacheControl,
		"x-content-type-options": "nosniff",
		"content-security-policy": "default-src 'none'",
		etag: image.etag,
	};
}

export const imageRoutes = new Hono<AppEnv>()
	.get("/:listingId/:file", zValidator("param", imageParam), async (c) => {
		const { listingId, file } = c.req.valid("param");
		const object = await c.env.IMAGES.get(imageStorageKey(listingId, file));
		if (!object) {
			return c.json({ error: "image_not_found" }, 404);
		}
		return new Response(object.body, {
			headers: imageHeaders(
				{ contentType: object.httpMetadata?.contentType ?? FALLBACK_CONTENT_TYPE, etag: object.httpEtag },
				IMMUTABLE_CACHE,
			),
		});
	})
	.get("/:listingId/:width/:file", zValidator("param", variantParam), async (c) => {
		const { listingId, file, width } = c.req.valid("param");
		const variant = await loadImageVariant(c.env.IMAGES, c.env.IMAGE_RESIZER, {
			listingId,
			fileName: file,
			width,
			format: negotiateVariantFormat(c.req.header(NEGOTIATED_BY)),
		});
		const dimensions = variant.measuredOriginal;
		if (dimensions) {
			inBackground(c, (db) => recordMissingImageDimensions(db, { listingId, fileName: file, dimensions }));
		}
		return new Response(variant.body, {
			headers: {
				...imageHeaders(variant, variant.resized ? IMMUTABLE_CACHE : UNRESIZED_CACHE),
				vary: NEGOTIATED_BY,
			},
		});
	});

import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { imageStorageKey } from "../use-cases/add-listing-image";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const FALLBACK_CONTENT_TYPE = "application/octet-stream";

export const imageFileName = z.string().regex(/^[0-9a-f-]{36}\.(jpg|png|webp)$/);

const imageParam = z.object({ listingId: z.uuid(), file: imageFileName });

export function imageUrl(storageKey: string): string {
	const [, listingId, file] = storageKey.split("/");
	return `/api/images/${listingId}/${file}`;
}

export const imageRoutes = new Hono<AppEnv>().get("/:listingId/:file", zValidator("param", imageParam), async (c) => {
	const { listingId, file } = c.req.valid("param");
	const object = await c.env.IMAGES.get(imageStorageKey(listingId, file));
	if (!object) {
		return c.json({ error: "image_not_found" }, 404);
	}
	return new Response(object.body, {
		headers: {
			"content-type": object.httpMetadata?.contentType ?? FALLBACK_CONTENT_TYPE,
			"cache-control": IMMUTABLE_CACHE,
			"x-content-type-options": "nosniff",
			"content-security-policy": "default-src 'none'",
			etag: object.httpEtag,
		},
	});
});

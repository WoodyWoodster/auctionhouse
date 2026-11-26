import { schema, setListingStatus, withDatabase } from "@auctionhouse/db";
import {
	IMAGE_VARIANT_WIDTHS,
	ImageFormat,
	imageVariantPath,
	ListingStatus,
	MAX_IMAGE_BYTES,
	MAX_IMAGES_PER_LISTING,
	MIN_IMAGE_LONG_EDGE,
	detectImageFormat, readImageDimensions,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { CERAMICS_BODY, LISTING_PHOTO_SIZE, png, pngOfSize } from "./fixtures";
import { anonymous, signUp, type TestClient } from "./helpers";

interface PhotoBody {
	url: string;
	position: number;
	width: number | null;
	height: number | null;
}

interface ImageBody {
	image: PhotoBody;
}

interface ListingsBody {
	listings: { id: string; images: PhotoBody[] }[];
}

const IMMUTABLE = "public, max-age=31536000, immutable";
const SHORT_LIVED = "public, max-age=300";
const ACCEPTS_WEBP = { accept: "image/webp,image/apng,image/*,*/*;q=0.8" };
const ACCEPTS_AVIF = { accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8" };
const RESIZING_UNAVAILABLE = {
	IMAGE_RESIZER: {
		input() {
			throw new Error("IMAGES_TRANSFORM_ERROR 9422: the transformation quota is used up");
		},
	},
};

async function sellerWithDraft(name: string): Promise<{ client: TestClient; listingId: string }> {
	const client = await signUp(name);
	await client.request("/api/sellers", {
		method: "POST",
		body: { displayName: "Photo Shop", traderStatus: TraderStatus.Private },
	});
	const created = await client.request("/api/listings", {
		method: "POST",
		body: {
			title: "Linen apron",
			description: "Natural flax.",
			...CERAMICS_BODY,
			priceMinorUnits: 4500,
			shippingMinorUnits: 500,
			quantity: 1,
		},
	});
	const { listing } = await created.json<{ listing: { id: string } }>();
	return { client, listingId: listing.id };
}

async function uploadPhoto(client: TestClient, listingId: string, bytes = png()): Promise<PhotoBody> {
	const uploaded = await client.upload(`/api/listings/${listingId}/images`, bytes);
	expect(uploaded.status).toBe(201);
	return (await uploaded.json<ImageBody>()).image;
}

async function bytesOf(response: Response): Promise<Uint8Array> {
	return new Uint8Array(await response.arrayBuffer());
}

async function photoStoredBeforeSizes(
	listingId: string,
	recorded: { width?: number; height?: number } = {},
): Promise<string> {
	const file = `${crypto.randomUUID()}.png`;
	const storageKey = `listings/${listingId}/${file}`;
	await env.IMAGES.put(storageKey, png(), { httpMetadata: { contentType: "image/png" } });
	await withDatabase(env.DB.connectionString, (db) =>
		db.insert(schema.listingImage).values({ listingId, storageKey, position: 0, ...recorded }),
	);
	return `/api/images/${listingId}/${file}`;
}

async function listedPhotos(client: TestClient, listingId: string): Promise<PhotoBody[]> {
	const mine = await (await client.request("/api/sellers/me/listings")).json<ListingsBody>();
	return mine.listings.find((listing) => listing.id === listingId)?.images ?? [];
}

function databaseOutOfReach(): { DB: { connectionString: string } } {
	const url = new URL(env.DB.connectionString);
	url.pathname = `/missing_${crypto.randomUUID().replaceAll("-", "")}`;
	return { DB: { connectionString: url.toString() } };
}

describe("listing photos", () => {
	it("stores an uploaded photo and serves the same bytes back as an image", async () => {
		const { client, listingId } = await sellerWithDraft("Ivy");
		const photo = png();

		const image = await uploadPhoto(client, listingId, photo);
		expect(image.position).toBe(0);

		const served = await anonymous(image.url);
		expect(served.status).toBe(200);
		expect(served.headers.get("content-type")).toBe("image/png");
		expect(served.headers.get("x-content-type-options")).toBe("nosniff");
		expect(await bytesOf(served)).toEqual(photo);
	});

	it("numbers photos in upload order", async () => {
		const { client, listingId } = await sellerWithDraft("Jo");
		const first = await uploadPhoto(client, listingId);
		const second = await uploadPhoto(client, listingId);
		expect([first.position, second.position]).toEqual([0, 1]);
	});

	it("rejects files that are not JPEG, PNG or WebP, whatever they are labelled", async () => {
		const { client, listingId } = await sellerWithDraft("Kit");
		const html = new TextEncoder().encode("<html><script>alert(1)</script></html>");
		const response = await client.upload(`/api/listings/${listingId}/images`, html);
		expect(response.status).toBe(415);
	});

	it("rejects a file that starts like a photo but has no readable size", async () => {
		const { client, listingId } = await sellerWithDraft("Kai");
		const truncated = png().slice(0, 12);
		const response = await client.upload(`/api/listings/${listingId}/images`, truncated);
		expect(response.status).toBe(415);
		expect(await response.json()).toEqual({ error: "image_type_unsupported" });
	});

	it("rejects a photo over the size limit", async () => {
		const { client, listingId } = await sellerWithDraft("Lou");
		const oversized = new Uint8Array(MAX_IMAGE_BYTES + 1);
		oversized.set(png());
		const response = await client.upload(`/api/listings/${listingId}/images`, oversized);
		expect(response.status).toBe(413);
	});

	it("stops at the maximum number of photos per listing", async () => {
		const { client, listingId } = await sellerWithDraft("Mo");
		for (let i = 0; i < MAX_IMAGES_PER_LISTING; i++) {
			expect((await client.upload(`/api/listings/${listingId}/images`, png())).status).toBe(201);
		}
		expect((await client.upload(`/api/listings/${listingId}/images`, png())).status).toBe(409);
	});

	it("only lets the listing's own seller add photos", async () => {
		const { listingId } = await sellerWithDraft("Ned");
		const other = await sellerWithDraft("Oz");
		expect((await other.client.upload(`/api/listings/${listingId}/images`, png())).status).toBe(404);
		const signedOut = await anonymous(`/api/listings/${listingId}/images`);
		expect(signedOut.status).toBe(404);
	});

	it("answers not found for photo addresses that do not exist or are malformed", async () => {
		expect((await anonymous(`/api/images/${crypto.randomUUID()}/${crypto.randomUUID()}.png`)).status).toBe(404);
		expect((await anonymous(`/api/images/${crypto.randomUUID()}/..%2Fsecret.png`)).status).toBe(400);
	});

	it("lets the seller remove a photo, after which it is no longer served or listed", async () => {
		const { client, listingId } = await sellerWithDraft("Pat");
		const image = await uploadPhoto(client, listingId);
		const file = image.url.split("/").pop();

		const mine = await client.request("/api/sellers/me/listings");
		const before = await mine.json<ListingsBody>();
		expect(before.listings.find((listing) => listing.id === listingId)?.images).toHaveLength(1);

		const removed = await client.request(`/api/listings/${listingId}/images/${file}`, { method: "DELETE" });
		expect(removed.status).toBe(200);
		expect((await anonymous(image.url)).status).toBe(404);

		const after = await (await client.request("/api/sellers/me/listings")).json<ListingsBody>();
		expect(after.listings.find((listing) => listing.id === listingId)?.images).toHaveLength(0);
		const again = await client.request(`/api/listings/${listingId}/images/${file}`, { method: "DELETE" });
		expect(again.status).toBe(404);
	});

	it("does not let another seller remove a photo", async () => {
		const { client, listingId } = await sellerWithDraft("Quin");
		const image = await uploadPhoto(client, listingId);
		const other = await sellerWithDraft("Rae");

		const response = await other.client.request(`/api/listings/${listingId}/images/${image.url.split("/").pop()}`, {
			method: "DELETE",
		});
		expect(response.status).toBe(404);
		expect((await anonymous(image.url)).status).toBe(200);
	});

	it("keeps the photos of a sold listing: they can no longer be added to or removed", async () => {
		const { client, listingId } = await sellerWithDraft("Sol");
		const image = await uploadPhoto(client, listingId);
		await withDatabase(env.DB.connectionString, (db) =>
			setListingStatus(db, listingId, ListingStatus.Draft, ListingStatus.Sold),
		);

		const removed = await client.request(`/api/listings/${listingId}/images/${image.url.split("/").pop()}`, {
			method: "DELETE",
		});
		expect(removed.status).toBe(404);
		expect((await client.upload(`/api/listings/${listingId}/images`, png())).status).toBe(404);
		expect((await anonymous(image.url)).status).toBe(200);
	});
});

describe("photo sizes", () => {
	it("records a photo's width and height and returns them wherever the photo appears", async () => {
		const { client, listingId } = await sellerWithDraft("Tess");
		const portrait = { width: 900, height: 1350 };

		const image = await uploadPhoto(client, listingId, await pngOfSize(portrait.width, portrait.height));
		expect(image).toMatchObject(portrait);

		const mine = await (await client.request("/api/sellers/me/listings")).json<ListingsBody>();
		expect(mine.listings.find((listing) => listing.id === listingId)?.images).toEqual([image]);

		await withDatabase(env.DB.connectionString, (db) =>
			setListingStatus(db, listingId, ListingStatus.Draft, ListingStatus.Active),
		);
		const shown = await (await anonymous(`/api/listings/${listingId}`)).json<{ listing: { images: PhotoBody[] } }>();
		expect(shown.listing.images).toEqual([image]);

		const buyer = await signUp("Uma");
		const added = await buyer.request("/api/cart/items", { method: "POST", body: { listingId } });
		const { cart } = await added.json<{
			cart: { groups: { items: { imageUrl: string; imageWidth: number; imageHeight: number }[] }[] };
		}>();
		expect(cart.groups[0]?.items[0]).toMatchObject({
			imageUrl: image.url,
			imageWidth: portrait.width,
			imageHeight: portrait.height,
		});
	});

	it("keeps showing and serving photos stored before sizes were recorded", async () => {
		const { client, listingId } = await sellerWithDraft("Vic");
		const url = await photoStoredBeforeSizes(listingId);

		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, width: null, height: null }]);
		expect((await anonymous(url)).status).toBe(200);
		const resized = await anonymous(imageVariantPath(url, 160), { headers: ACCEPTS_WEBP });
		expect(readImageDimensions(await bytesOf(resized), ImageFormat.Webp)?.width).toBe(160);
	});

	it("fills in an older photo's size the first time a resized copy of it is made", async () => {
		const { client, listingId } = await sellerWithDraft("Flo");
		const url = await photoStoredBeforeSizes(listingId);

		const resized = await anonymous(imageVariantPath(url, 320), { headers: ACCEPTS_WEBP });

		expect(resized.status).toBe(200);
		await resized.body?.cancel();
		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, ...LISTING_PHOTO_SIZE }]);
	});

	it("fills in the size when several resized copies are made at the same moment", async () => {
		const { client, listingId } = await sellerWithDraft("Gia");
		const url = await photoStoredBeforeSizes(listingId);

		const copies = await Promise.all(
			IMAGE_VARIANT_WIDTHS.flatMap((width) =>
				[ACCEPTS_WEBP, ACCEPTS_AVIF].map((headers) => anonymous(imageVariantPath(url, width), { headers })),
			),
		);

		expect(copies.map((copy) => copy.status)).toEqual(copies.map(() => 200));
		await Promise.all(copies.map((copy) => copy.body?.cancel()));
		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, ...LISTING_PHOTO_SIZE }]);
	});

	it("leaves a size that is already recorded alone", async () => {
		const { client, listingId } = await sellerWithDraft("Hal");
		const recorded = { width: 2400, height: 1800 };
		const url = await photoStoredBeforeSizes(listingId, recorded);

		const resized = await anonymous(imageVariantPath(url, 320), { headers: ACCEPTS_WEBP });

		expect(resized.status).toBe(200);
		await resized.body?.cancel();
		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, ...recorded }]);
	});

	it("still serves the resized copy when the size cannot be saved, and saves it with a later copy", async () => {
		const { client, listingId } = await sellerWithDraft("Ike");
		const url = await photoStoredBeforeSizes(listingId);

		const unsaved = await anonymous(imageVariantPath(url, 320), {
			headers: ACCEPTS_WEBP,
			bindings: databaseOutOfReach(),
		});

		expect(unsaved.status).toBe(200);
		expect(unsaved.headers.get("cache-control")).toBe(IMMUTABLE);
		expect(readImageDimensions(await bytesOf(unsaved), ImageFormat.Webp)?.width).toBe(320);
		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, width: null, height: null }]);

		const later = await anonymous(imageVariantPath(url, 640), { headers: ACCEPTS_WEBP });
		await later.body?.cancel();
		expect(await listedPhotos(client, listingId)).toEqual([{ url, position: 0, ...LISTING_PHOTO_SIZE }]);
	});

	it("rejects a photo whose longer edge is under the minimum, and says what the minimum is", async () => {
		const { client, listingId } = await sellerWithDraft("Wren");
		const tooSmall = await pngOfSize(MIN_IMAGE_LONG_EDGE - 1, 600);

		const response = await client.upload(`/api/listings/${listingId}/images`, tooSmall);

		expect(response.status).toBe(422);
		expect(await response.json()).toEqual({
			error: "image_too_small",
			details: { width: MIN_IMAGE_LONG_EDGE - 1, height: 600, minLongEdge: MIN_IMAGE_LONG_EDGE },
		});
		const mine = await (await client.request("/api/sellers/me/listings")).json<ListingsBody>();
		expect(mine.listings.find((listing) => listing.id === listingId)?.images).toHaveLength(0);
	});

	it("accepts a narrow photo as long as one edge reaches the minimum", async () => {
		const { client, listingId } = await sellerWithDraft("Xan");
		const image = await uploadPhoto(client, listingId, await pngOfSize(500, MIN_IMAGE_LONG_EDGE));
		expect(image).toMatchObject({ width: 500, height: MIN_IMAGE_LONG_EDGE });
	});
});

describe("resized photos", () => {
	it("serves a photo resized to the requested width, in a modern format, cacheable for good", async () => {
		const { client, listingId } = await sellerWithDraft("Yas");
		const image = await uploadPhoto(client, listingId);

		const served = await anonymous(imageVariantPath(image.url, 320), { headers: ACCEPTS_WEBP });

		expect(served.status).toBe(200);
		expect(served.headers.get("content-type")).toBe("image/webp");
		expect(served.headers.get("cache-control")).toBe(IMMUTABLE);
		expect(served.headers.get("vary")).toBe("Accept");
		expect(served.headers.get("x-content-type-options")).toBe("nosniff");
		expect(readImageDimensions(await bytesOf(served), ImageFormat.Webp)).toEqual({
			width: 320,
			height: (320 * LISTING_PHOTO_SIZE.height) / LISTING_PHOTO_SIZE.width,
		});
	});

	it("chooses the format from what the browser accepts", async () => {
		const { client, listingId } = await sellerWithDraft("Zed");
		const image = await uploadPhoto(client, listingId);
		const variant = imageVariantPath(image.url, 160);

		const avif = await anonymous(variant, { headers: ACCEPTS_AVIF });
		const webp = await anonymous(variant, { headers: ACCEPTS_WEBP });
		const plain = await anonymous(variant);

		expect(avif.headers.get("content-type")).toBe("image/avif");
		expect(webp.headers.get("content-type")).toBe("image/webp");
		expect(plain.headers.get("content-type")).toBe("image/jpeg");
		expect(readImageDimensions(await bytesOf(plain), ImageFormat.Jpeg)?.width).toBe(160);
		await avif.body?.cancel();
		await webp.body?.cancel();
	});

	it("never enlarges a photo narrower than the requested width", async () => {
		const { client, listingId } = await sellerWithDraft("Abe");
		const image = await uploadPhoto(client, listingId, await pngOfSize(900, 1200));

		const served = await anonymous(imageVariantPath(image.url, 1280), { headers: ACCEPTS_WEBP });

		const bytes = await bytesOf(served);
		const format = detectImageFormat(bytes);
		expect(format && readImageDimensions(bytes, format)).toEqual({ width: 900, height: 1200 });
	});

	it("serves the original when re-encoding would make the file bigger, labelled with its real type", async () => {
		const { client, listingId } = await sellerWithDraft("Cam");
		const original = await pngOfSize(900, 1200);
		const image = await uploadPhoto(client, listingId, original);

		const served = await anonymous(imageVariantPath(image.url, 1280), { headers: ACCEPTS_WEBP });
		const bytes = await bytesOf(served);

		expect(bytes.byteLength).toBeLessThanOrEqual(original.byteLength);
		expect(served.headers.get("content-type")).toBe(detectImageFormat(bytes)?.contentType);
		expect(served.headers.get("cache-control")).toBe(IMMUTABLE);
	});

	it("keeps a resized photo, so it is served again without resizing", async () => {
		const { client, listingId } = await sellerWithDraft("Bea");
		const image = await uploadPhoto(client, listingId);
		const variant = imageVariantPath(image.url, 640);
		const first = await bytesOf(await anonymous(variant, { headers: ACCEPTS_WEBP }));

		const again = await anonymous(variant, { headers: ACCEPTS_WEBP, bindings: RESIZING_UNAVAILABLE });

		expect(again.status).toBe(200);
		expect(again.headers.get("content-type")).toBe("image/webp");
		expect(again.headers.get("cache-control")).toBe(IMMUTABLE);
		expect(await bytesOf(again)).toEqual(first);
	});

	it("rejects widths outside the allowed set", async () => {
		const { client, listingId } = await sellerWithDraft("Cal");
		const image = await uploadPhoto(client, listingId);
		const file = image.url.split("/").pop();

		for (const width of ["321", "2560", "0320", "320.0", "w320", "-320", "320px"]) {
			const response = await anonymous(`/api/images/${listingId}/${width}/${file}`, { headers: ACCEPTS_WEBP });
			expect(response.status, width).toBe(400);
		}
	});

	it("answers not found for a resized photo that does not exist", async () => {
		const missing = `/api/images/${crypto.randomUUID()}/320/${crypto.randomUUID()}.jpg`;
		const response = await anonymous(missing, { headers: ACCEPTS_WEBP });
		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: "image_not_found" });
	});

	it("falls back to the original, briefly cached, when resizing is unavailable", async () => {
		const { client, listingId } = await sellerWithDraft("Dot");
		const photo = png();
		const image = await uploadPhoto(client, listingId, photo);
		const variant = imageVariantPath(image.url, 320);

		const fallback = await anonymous(variant, { headers: ACCEPTS_WEBP, bindings: RESIZING_UNAVAILABLE });

		expect(fallback.status).toBe(200);
		expect(fallback.headers.get("content-type")).toBe("image/png");
		expect(fallback.headers.get("cache-control")).toBe(SHORT_LIVED);
		expect(fallback.headers.get("vary")).toBe("Accept");
		expect(await bytesOf(fallback)).toEqual(photo);

		const recovered = await anonymous(variant, { headers: ACCEPTS_WEBP });
		expect(recovered.headers.get("content-type")).toBe("image/webp");
		expect(recovered.headers.get("cache-control")).toBe(IMMUTABLE);
		await recovered.body?.cancel();
	});

	it("stops serving resized copies once the seller removes the photo, and stores none of them", async () => {
		const { client, listingId } = await sellerWithDraft("Eve");
		const image = await uploadPhoto(client, listingId);
		const variant = imageVariantPath(image.url, 320);
		expect((await anonymous(variant, { headers: ACCEPTS_WEBP })).status).toBe(200);
		expect((await anonymous(variant, { headers: ACCEPTS_AVIF })).status).toBe(200);

		await client.request(`/api/listings/${listingId}/images/${image.url.split("/").pop()}`, { method: "DELETE" });

		expect((await anonymous(variant, { headers: ACCEPTS_WEBP })).status).toBe(404);
		const kept = await env.IMAGES.list();
		expect(kept.objects.filter((object) => object.key.includes(listingId))).toEqual([]);
	});
});

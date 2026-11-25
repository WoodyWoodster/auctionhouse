import { setListingStatus, withDatabase } from "@auctionhouse/db";
import {
	ListingCondition,
	ListingStatus,
	MAX_IMAGE_BYTES,
	MAX_IMAGES_PER_LISTING,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { anonymous, signUp, type TestClient } from "./helpers";

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function png(extraBytes = 32): Uint8Array {
	const bytes = new Uint8Array(PNG_HEADER.length + extraBytes);
	bytes.set(PNG_HEADER);
	crypto.getRandomValues(bytes.subarray(PNG_HEADER.length, PNG_HEADER.length + Math.min(extraBytes, 1024)));
	return bytes;
}

interface ImageBody {
	image: { url: string; position: number };
}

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
			condition: ListingCondition.New,
			priceMinorUnits: 4500,
			shippingMinorUnits: 500,
			quantity: 1,
		},
	});
	const { listing } = await created.json<{ listing: { id: string } }>();
	return { client, listingId: listing.id };
}

describe("listing photos", () => {
	it("stores an uploaded photo and serves the same bytes back as an image", async () => {
		const { client, listingId } = await sellerWithDraft("Ivy");
		const photo = png();

		const uploaded = await client.upload(`/api/listings/${listingId}/images`, photo);
		expect(uploaded.status).toBe(201);
		const { image } = await uploaded.json<ImageBody>();
		expect(image.position).toBe(0);

		const served = await anonymous(image.url);
		expect(served.status).toBe(200);
		expect(served.headers.get("content-type")).toBe("image/png");
		expect(served.headers.get("x-content-type-options")).toBe("nosniff");
		expect(new Uint8Array(await served.arrayBuffer())).toEqual(photo);
	});

	it("numbers photos in upload order", async () => {
		const { client, listingId } = await sellerWithDraft("Jo");
		const first = await (await client.upload(`/api/listings/${listingId}/images`, png())).json<ImageBody>();
		const second = await (await client.upload(`/api/listings/${listingId}/images`, png())).json<ImageBody>();
		expect([first.image.position, second.image.position]).toEqual([0, 1]);
	});

	it("rejects files that are not JPEG, PNG or WebP, whatever they are labelled", async () => {
		const { client, listingId } = await sellerWithDraft("Kit");
		const html = new TextEncoder().encode("<html><script>alert(1)</script></html>");
		const response = await client.upload(`/api/listings/${listingId}/images`, html);
		expect(response.status).toBe(415);
	});

	it("rejects a photo over the size limit", async () => {
		const { client, listingId } = await sellerWithDraft("Lou");
		const response = await client.upload(`/api/listings/${listingId}/images`, png(MAX_IMAGE_BYTES));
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
		const { image } = await (await client.upload(`/api/listings/${listingId}/images`, png())).json<ImageBody>();
		const file = image.url.split("/").pop();

		const mine = await client.request("/api/sellers/me/listings");
		const before = await mine.json<{ listings: { id: string; images: { url: string }[] }[] }>();
		expect(before.listings.find((listing) => listing.id === listingId)?.images).toHaveLength(1);

		const removed = await client.request(`/api/listings/${listingId}/images/${file}`, { method: "DELETE" });
		expect(removed.status).toBe(200);
		expect((await anonymous(image.url)).status).toBe(404);

		const after = await (await client.request("/api/sellers/me/listings")).json<typeof before>();
		expect(after.listings.find((listing) => listing.id === listingId)?.images).toHaveLength(0);
		const again = await client.request(`/api/listings/${listingId}/images/${file}`, { method: "DELETE" });
		expect(again.status).toBe(404);
	});

	it("does not let another seller remove a photo", async () => {
		const { client, listingId } = await sellerWithDraft("Quin");
		const { image } = await (await client.upload(`/api/listings/${listingId}/images`, png())).json<ImageBody>();
		const other = await sellerWithDraft("Rae");

		const response = await other.client.request(`/api/listings/${listingId}/images/${image.url.split("/").pop()}`, {
			method: "DELETE",
		});
		expect(response.status).toBe(404);
		expect((await anonymous(image.url)).status).toBe(200);
	});

	it("keeps the photos of a sold listing: they can no longer be added to or removed", async () => {
		const { client, listingId } = await sellerWithDraft("Sol");
		const { image } = await (await client.upload(`/api/listings/${listingId}/images`, png())).json<ImageBody>();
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

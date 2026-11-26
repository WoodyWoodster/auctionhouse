import { describe, expect, it } from "vitest";
import { readImageDimensions } from "./image-dimensions";
import { ImageFormat, imageVariantPath, meetsMinimumImageSize } from "./images";

const ascii = (value: string) => [...value].map((character) => character.charCodeAt(0));
const uint16 = (value: number) => [(value >> 8) & 0xff, value & 0xff];
const uint16LittleEndian = (value: number) => [value & 0xff, (value >> 8) & 0xff];
const uint24LittleEndian = (value: number) => [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff];
const uint32 = (value: number) => [...uint16(value >>> 16), ...uint16(value & 0xffff)];
const uint32LittleEndian = (value: number) => [...uint16LittleEndian(value & 0xffff), ...uint16LittleEndian(value >>> 16)];

function png(width: number, height: number): Uint8Array {
	return new Uint8Array([
		0x89,
		...ascii("PNG\r\n"),
		0x1a,
		0x0a,
		...uint32(13),
		...ascii("IHDR"),
		...uint32(width),
		...uint32(height),
		8,
		2,
		0,
		0,
		0,
	]);
}

function jpegSegment(marker: number, payload: readonly number[]): number[] {
	return [0xff, marker, ...uint16(payload.length + 2), ...payload];
}

function exif(orientation: number, byteOrder: "II" | "MM"): number[] {
	const short = byteOrder === "II" ? uint16LittleEndian : uint16;
	const long = byteOrder === "II" ? uint32LittleEndian : uint32;
	const entry = (tag: number, value: number) => [...short(tag), ...short(3), ...long(1), ...short(value), 0, 0];
	return jpegSegment(0xe1, [
		...ascii("Exif\0\0"),
		...ascii(byteOrder),
		...short(42),
		...long(8),
		...short(2),
		...entry(0x010f, 0),
		...entry(0x0112, orientation),
		...long(0),
	]);
}

function jpeg(width: number, height: number, options: { frameMarker?: number; before?: number[] } = {}): Uint8Array {
	return new Uint8Array([
		0xff,
		0xd8,
		...jpegSegment(0xe0, [...ascii("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0]),
		...(options.before ?? []),
		...jpegSegment(0xdb, new Array<number>(65).fill(1)),
		...jpegSegment(0xc4, new Array<number>(20).fill(0)),
		...jpegSegment(options.frameMarker ?? 0xc0, [8, ...uint16(height), ...uint16(width), 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]),
		0xff,
		0xda,
	]);
}

function webp(chunkType: string, chunk: readonly number[]): Uint8Array {
	return new Uint8Array([
		...ascii("RIFF"),
		...uint32LittleEndian(chunk.length + 12),
		...ascii("WEBP"),
		...ascii(chunkType),
		...uint32LittleEndian(chunk.length),
		...chunk,
	]);
}

describe("readImageDimensions", () => {
	it("reads a PNG's size from its header", () => {
		expect(readImageDimensions(png(1600, 1200), ImageFormat.Png)).toEqual({ width: 1600, height: 1200 });
	});

	it("reads a JPEG's size from its frame header, baseline or progressive, skipping other segments", () => {
		expect(readImageDimensions(jpeg(4032, 3024), ImageFormat.Jpeg)).toEqual({ width: 4032, height: 3024 });
		expect(readImageDimensions(jpeg(1280, 853, { frameMarker: 0xc2 }), ImageFormat.Jpeg)).toEqual({
			width: 1280,
			height: 853,
		});
	});

	it("reports a JPEG the way it is displayed when the camera stored it on its side", () => {
		const landscapeSensorHeldUpright = jpeg(4032, 3024, { before: exif(6, "MM") });
		const rotatedOtherWay = jpeg(4032, 3024, { before: exif(8, "II") });
		const upsideDown = jpeg(4032, 3024, { before: exif(3, "II") });
		expect(readImageDimensions(landscapeSensorHeldUpright, ImageFormat.Jpeg)).toEqual({ width: 3024, height: 4032 });
		expect(readImageDimensions(rotatedOtherWay, ImageFormat.Jpeg)).toEqual({ width: 3024, height: 4032 });
		expect(readImageDimensions(upsideDown, ImageFormat.Jpeg)).toEqual({ width: 4032, height: 3024 });
	});

	it("reads lossy, lossless and extended WebP sizes", () => {
		const lossy = webp("VP8 ", [0, 0, 0, 0x9d, 0x01, 0x2a, ...uint16LittleEndian(1024), ...uint16LittleEndian(768)]);
		const lossless = webp("VP8L", [0x2f, ...uint32LittleEndian((900 - 1) | ((1350 - 1) << 14))]);
		const extended = webp("VP8X", [0x10, 0, 0, 0, ...uint24LittleEndian(2000 - 1), ...uint24LittleEndian(1500 - 1)]);
		expect(readImageDimensions(lossy, ImageFormat.Webp)).toEqual({ width: 1024, height: 768 });
		expect(readImageDimensions(lossless, ImageFormat.Webp)).toEqual({ width: 900, height: 1350 });
		expect(readImageDimensions(extended, ImageFormat.Webp)).toEqual({ width: 2000, height: 1500 });
	});

	it("gives nothing for files that are cut short, empty or only look like an image", () => {
		const signatureOnly = png(800, 800).subarray(0, 8);
		const jpegWithoutFrame = jpeg(800, 800).subarray(0, 24);
		const zeroSized = png(0, 900);
		expect(readImageDimensions(signatureOnly, ImageFormat.Png)).toBeUndefined();
		expect(readImageDimensions(jpegWithoutFrame, ImageFormat.Jpeg)).toBeUndefined();
		expect(readImageDimensions(zeroSized, ImageFormat.Png)).toBeUndefined();
		expect(readImageDimensions(webp("ALPH", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), ImageFormat.Webp)).toBeUndefined();
		expect(readImageDimensions(new Uint8Array(), ImageFormat.Jpeg)).toBeUndefined();
	});
});

describe("meetsMinimumImageSize", () => {
	it("judges a photo by its longer edge", () => {
		expect(meetsMinimumImageSize({ width: 800, height: 450 })).toBe(true);
		expect(meetsMinimumImageSize({ width: 600, height: 800 })).toBe(true);
		expect(meetsMinimumImageSize({ width: 799, height: 799 })).toBe(false);
	});
});

describe("imageVariantPath", () => {
	it("puts the width before the file name", () => {
		expect(imageVariantPath("/api/images/listing-1/photo.jpg", 320)).toBe("/api/images/listing-1/320/photo.jpg");
	});
});

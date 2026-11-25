import { describe, expect, it } from "vitest";
import { detectImageFormat, ImageFormat } from "./images";

const bytes = (...values: number[]) => new Uint8Array([...values, 0, 0, 0, 0]);
const text = (value: string) => Uint8Array.from(value, (character) => character.charCodeAt(0));

describe("detectImageFormat", () => {
	it("recognises JPEG, PNG and WebP from their leading bytes", () => {
		expect(detectImageFormat(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe(ImageFormat.Jpeg);
		expect(detectImageFormat(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe(ImageFormat.Png);
		expect(detectImageFormat(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50))).toBe(
			ImageFormat.Webp,
		);
	});

	it("rejects other content whatever it claims to be", () => {
		const html = text("<html><script>alert(1)</script></html>");
		const svg = text('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
		const riffButNotWebp = bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45);
		expect(detectImageFormat(html)).toBeUndefined();
		expect(detectImageFormat(svg)).toBeUndefined();
		expect(detectImageFormat(riffButNotWebp)).toBeUndefined();
		expect(detectImageFormat(new Uint8Array())).toBeUndefined();
	});
});

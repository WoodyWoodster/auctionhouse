const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_GREYSCALE_HEADER_TAIL = [8, 0, 0, 0, 0];
const PNG_CHUNK_OVERHEAD = 12;
const CRC_POLYNOMIAL = 0xedb88320;
const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, index) => {
	let value = index;
	for (let bit = 0; bit < 8; bit++) {
		value = value & 1 ? CRC_POLYNOMIAL ^ (value >>> 1) : value >>> 1;
	}
	return value;
});
const encoder = new TextEncoder();

function crc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) {
		crc = (CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
	}
	return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
	const chunk = new Uint8Array(PNG_CHUNK_OVERHEAD + data.byteLength);
	const view = new DataView(chunk.buffer);
	view.setUint32(0, data.byteLength);
	chunk.set(encoder.encode(type), 4);
	chunk.set(data, 8);
	view.setUint32(8 + data.byteLength, crc32(chunk.subarray(4, 8 + data.byteLength)));
	return chunk;
}

async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
	const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
	return new Uint8Array(await new Response(compressed).arrayBuffer());
}

export async function pngOfSize(width: number, height: number): Promise<Uint8Array> {
	const header = new Uint8Array(8 + PNG_GREYSCALE_HEADER_TAIL.length);
	const view = new DataView(header.buffer);
	view.setUint32(0, width);
	view.setUint32(4, height);
	header.set(PNG_GREYSCALE_HEADER_TAIL, 8);
	const blackScanlines = new Uint8Array(height * (width + 1));
	const chunks = [
		new Uint8Array(PNG_SIGNATURE),
		pngChunk("IHDR", header),
		pngChunk("IDAT", await deflate(blackScanlines)),
		pngChunk("IEND", new Uint8Array()),
	];
	return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

export const LISTING_PHOTO_SIZE = { width: 1200, height: 900 } as const;

const LISTING_PHOTO = await pngOfSize(LISTING_PHOTO_SIZE.width, LISTING_PHOTO_SIZE.height);

export function png(): Uint8Array {
	return LISTING_PHOTO;
}

export const CERAMICS_ROW = {
	verticalId: "handmade",
	categoryId: "handmade/ceramics",
	conditionGrade: "new",
} as const;

export const CERAMICS_BODY = {
	categoryId: "handmade/ceramics",
	conditionGrade: "new",
	declarationAccepted: true,
} as const;

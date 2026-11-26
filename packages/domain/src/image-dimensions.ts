import { type ImageDimensions, ImageFormat } from "./images";

const PNG_IHDR_TYPE_OFFSET = 12;
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;
const PNG_IHDR = "IHDR";

const JPEG_FIRST_SEGMENT_OFFSET = 2;
const JPEG_MARKER_PREFIX = 0xff;
const JPEG_START_OF_SCAN = 0xda;
const JPEG_END_OF_IMAGE = 0xd9;
const JPEG_APP1 = 0xe1;
const JPEG_FIRST_FRAME_MARKER = 0xc0;
const JPEG_LAST_FRAME_MARKER = 0xcf;
const JPEG_NON_FRAME_MARKERS: readonly number[] = [0xc4, 0xc8, 0xcc];
const JPEG_FRAME_HEIGHT_OFFSET = 3;
const JPEG_FRAME_WIDTH_OFFSET = 5;
const JPEG_FIRST_STANDALONE_MARKER = 0xd0;
const JPEG_LAST_STANDALONE_MARKER = 0xd7;
const JPEG_TEMPORARY_MARKER = 0x01;

const EXIF_HEADER = "Exif\0\0";
const TIFF_LITTLE_ENDIAN = "II";
const TIFF_BIG_ENDIAN = "MM";
const TIFF_FIRST_DIRECTORY_POINTER_OFFSET = 4;
const TIFF_ENTRY_COUNT_BYTES = 2;
const TIFF_ENTRY_BYTES = 12;
const TIFF_ENTRY_VALUE_OFFSET = 8;
const TIFF_ORIENTATION_TAG = 0x0112;
const FIRST_QUARTER_TURN_ORIENTATION = 5;
const LAST_QUARTER_TURN_ORIENTATION = 8;

const WEBP_CHUNK_TYPE_OFFSET = 12;
const WEBP_CHUNK_DATA_OFFSET = 20;
const WebpChunk = { Lossy: "VP8 ", Lossless: "VP8L", Extended: "VP8X" } as const;
const WEBP_LOSSY_START_CODE = [0x9d, 0x01, 0x2a];
const WEBP_LOSSY_START_CODE_OFFSET = 3;
const WEBP_LOSSY_WIDTH_OFFSET = 6;
const WEBP_LOSSY_HEIGHT_OFFSET = 8;
const WEBP_LOSSLESS_SIGNATURE = 0x2f;
const WEBP_LOSSLESS_HEIGHT_SHIFT = 14;
const WEBP_EXTENDED_WIDTH_OFFSET = 4;
const WEBP_EXTENDED_HEIGHT_OFFSET = 7;
const FOURTEEN_BITS = 0x3fff;

class ByteReader {
	private readonly view: DataView;

	constructor(private readonly bytes: Uint8Array) {
		this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	}

	private has(offset: number, length: number): boolean {
		return offset >= 0 && offset + length <= this.bytes.byteLength;
	}

	uint8(offset: number): number | undefined {
		return this.has(offset, 1) ? this.view.getUint8(offset) : undefined;
	}

	uint16(offset: number, littleEndian = false): number | undefined {
		return this.has(offset, 2) ? this.view.getUint16(offset, littleEndian) : undefined;
	}

	uint24LittleEndian(offset: number): number | undefined {
		if (!this.has(offset, 3)) {
			return undefined;
		}
		return this.view.getUint16(offset, true) | (this.view.getUint8(offset + 2) << 16);
	}

	uint32(offset: number, littleEndian = false): number | undefined {
		return this.has(offset, 4) ? this.view.getUint32(offset, littleEndian) : undefined;
	}

	ascii(offset: number, length: number): string | undefined {
		if (!this.has(offset, length)) {
			return undefined;
		}
		return String.fromCharCode(...this.bytes.subarray(offset, offset + length));
	}
}

type DimensionReader = (reader: ByteReader) => ImageDimensions | undefined;

function dimensions(width: number | undefined, height: number | undefined): ImageDimensions | undefined {
	if (width === undefined || height === undefined || width <= 0 || height <= 0) {
		return undefined;
	}
	return { width, height };
}

function readPngDimensions(reader: ByteReader): ImageDimensions | undefined {
	if (reader.ascii(PNG_IHDR_TYPE_OFFSET, PNG_IHDR.length) !== PNG_IHDR) {
		return undefined;
	}
	return dimensions(reader.uint32(PNG_WIDTH_OFFSET), reader.uint32(PNG_HEIGHT_OFFSET));
}

function isJpegFrameMarker(marker: number): boolean {
	return (
		marker >= JPEG_FIRST_FRAME_MARKER && marker <= JPEG_LAST_FRAME_MARKER && !JPEG_NON_FRAME_MARKERS.includes(marker)
	);
}

function isJpegStandaloneMarker(marker: number): boolean {
	return (
		marker === JPEG_TEMPORARY_MARKER ||
		(marker >= JPEG_FIRST_STANDALONE_MARKER && marker <= JPEG_LAST_STANDALONE_MARKER)
	);
}

function readExifOrientation(reader: ByteReader, segmentStart: number): number | undefined {
	if (reader.ascii(segmentStart, EXIF_HEADER.length) !== EXIF_HEADER) {
		return undefined;
	}
	const tiffStart = segmentStart + EXIF_HEADER.length;
	const byteOrder = reader.ascii(tiffStart, TIFF_LITTLE_ENDIAN.length);
	if (byteOrder !== TIFF_LITTLE_ENDIAN && byteOrder !== TIFF_BIG_ENDIAN) {
		return undefined;
	}
	const littleEndian = byteOrder === TIFF_LITTLE_ENDIAN;
	const directoryOffset = reader.uint32(tiffStart + TIFF_FIRST_DIRECTORY_POINTER_OFFSET, littleEndian);
	if (directoryOffset === undefined) {
		return undefined;
	}
	const directoryStart = tiffStart + directoryOffset;
	const entryCount = reader.uint16(directoryStart, littleEndian) ?? 0;
	for (let entry = 0; entry < entryCount; entry++) {
		const entryStart = directoryStart + TIFF_ENTRY_COUNT_BYTES + entry * TIFF_ENTRY_BYTES;
		if (reader.uint16(entryStart, littleEndian) === TIFF_ORIENTATION_TAG) {
			return reader.uint16(entryStart + TIFF_ENTRY_VALUE_OFFSET, littleEndian);
		}
	}
	return undefined;
}

function isQuarterTurn(orientation: number | undefined): boolean {
	return (
		orientation !== undefined &&
		orientation >= FIRST_QUARTER_TURN_ORIENTATION &&
		orientation <= LAST_QUARTER_TURN_ORIENTATION
	);
}

function readJpegFrame(reader: ByteReader, payloadStart: number, orientation: number | undefined) {
	const stored = dimensions(
		reader.uint16(payloadStart + JPEG_FRAME_WIDTH_OFFSET),
		reader.uint16(payloadStart + JPEG_FRAME_HEIGHT_OFFSET),
	);
	return stored && isQuarterTurn(orientation) ? { width: stored.height, height: stored.width } : stored;
}

function readJpegDimensions(reader: ByteReader): ImageDimensions | undefined {
	let offset = JPEG_FIRST_SEGMENT_OFFSET;
	let orientation: number | undefined;
	while (reader.uint8(offset) === JPEG_MARKER_PREFIX) {
		const marker = reader.uint8(offset + 1);
		if (marker === undefined || marker === JPEG_START_OF_SCAN || marker === JPEG_END_OF_IMAGE) {
			return undefined;
		}
		if (marker === JPEG_MARKER_PREFIX) {
			offset += 1;
			continue;
		}
		if (isJpegStandaloneMarker(marker)) {
			offset += 2;
			continue;
		}
		const payloadStart = offset + 2;
		if (isJpegFrameMarker(marker)) {
			return readJpegFrame(reader, payloadStart, orientation);
		}
		const length = reader.uint16(payloadStart);
		if (length === undefined || length < 2) {
			return undefined;
		}
		if (marker === JPEG_APP1) {
			orientation ??= readExifOrientation(reader, payloadStart + 2);
		}
		offset = payloadStart + length;
	}
	return undefined;
}

function readLossyWebpDimensions(reader: ByteReader): ImageDimensions | undefined {
	const startCode = WEBP_CHUNK_DATA_OFFSET + WEBP_LOSSY_START_CODE_OFFSET;
	if (!WEBP_LOSSY_START_CODE.every((value, index) => reader.uint8(startCode + index) === value)) {
		return undefined;
	}
	const width = reader.uint16(WEBP_CHUNK_DATA_OFFSET + WEBP_LOSSY_WIDTH_OFFSET, true);
	const height = reader.uint16(WEBP_CHUNK_DATA_OFFSET + WEBP_LOSSY_HEIGHT_OFFSET, true);
	return dimensions(
		width === undefined ? undefined : width & FOURTEEN_BITS,
		height === undefined ? undefined : height & FOURTEEN_BITS,
	);
}

function readLosslessWebpDimensions(reader: ByteReader): ImageDimensions | undefined {
	const packed = reader.uint32(WEBP_CHUNK_DATA_OFFSET + 1, true);
	if (reader.uint8(WEBP_CHUNK_DATA_OFFSET) !== WEBP_LOSSLESS_SIGNATURE || packed === undefined) {
		return undefined;
	}
	return {
		width: (packed & FOURTEEN_BITS) + 1,
		height: ((packed >>> WEBP_LOSSLESS_HEIGHT_SHIFT) & FOURTEEN_BITS) + 1,
	};
}

function readExtendedWebpDimensions(reader: ByteReader): ImageDimensions | undefined {
	const width = reader.uint24LittleEndian(WEBP_CHUNK_DATA_OFFSET + WEBP_EXTENDED_WIDTH_OFFSET);
	const height = reader.uint24LittleEndian(WEBP_CHUNK_DATA_OFFSET + WEBP_EXTENDED_HEIGHT_OFFSET);
	if (width === undefined || height === undefined) {
		return undefined;
	}
	return { width: width + 1, height: height + 1 };
}

const WEBP_READERS: Readonly<Record<string, DimensionReader>> = {
	[WebpChunk.Lossy]: readLossyWebpDimensions,
	[WebpChunk.Lossless]: readLosslessWebpDimensions,
	[WebpChunk.Extended]: readExtendedWebpDimensions,
};

function readWebpDimensions(reader: ByteReader): ImageDimensions | undefined {
	const chunkType = reader.ascii(WEBP_CHUNK_TYPE_OFFSET, WebpChunk.Lossy.length);
	return chunkType === undefined ? undefined : WEBP_READERS[chunkType]?.(reader);
}

const READERS = {
	[ImageFormat.Png.contentType]: readPngDimensions,
	[ImageFormat.Jpeg.contentType]: readJpegDimensions,
	[ImageFormat.Webp.contentType]: readWebpDimensions,
} satisfies Record<ImageFormat["contentType"], DimensionReader>;

export function readImageDimensions(bytes: Uint8Array, format: ImageFormat): ImageDimensions | undefined {
	return READERS[format.contentType](new ByteReader(bytes));
}

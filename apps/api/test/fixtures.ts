const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function png(extraBytes = 32): Uint8Array {
	const bytes = new Uint8Array(PNG_HEADER.length + extraBytes);
	bytes.set(PNG_HEADER);
	crypto.getRandomValues(bytes.subarray(PNG_HEADER.length, PNG_HEADER.length + Math.min(extraBytes, 1024)));
	return bytes;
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

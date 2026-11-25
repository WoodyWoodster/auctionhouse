export const AttributeType = {
	Choice: "choice",
	Number: "number",
	Text: "text",
	Year: "year",
} as const;
export type AttributeType = (typeof AttributeType)[keyof typeof AttributeType];

export const AttributeIssue = {
	Required: "required",
	Unknown: "unknown",
	InvalidChoice: "invalid_choice",
	InvalidNumber: "invalid_number",
	InvalidText: "invalid_text",
	OutOfRange: "out_of_range",
} as const;
export type AttributeIssue = (typeof AttributeIssue)[keyof typeof AttributeIssue];

export const MAX_ATTRIBUTE_TEXT_LENGTH = 80;
export const EARLIEST_YEAR = 1700;

const CATEGORY_SEPARATOR = "/";

export type AttributeValue = string | number;
export type AttributeValues = Readonly<Record<string, AttributeValue>>;

export interface AttributeDefinition {
	readonly key: string;
	readonly label: string;
	readonly type: AttributeType;
	readonly categoryId: string | null;
	readonly required: boolean;
	readonly facetable: boolean;
	readonly options: readonly string[] | null;
	readonly unit: string | null;
	readonly min: number | null;
	readonly max: number | null;
}

export interface AttributeProblem {
	readonly key: string;
	readonly issue: AttributeIssue;
}

export type AttributeValidation =
	| { readonly ok: true; readonly values: AttributeValues }
	| { readonly ok: false; readonly problems: readonly AttributeProblem[] };

export function isWithinCategory(categoryId: string, ancestorId: string): boolean {
	return categoryId === ancestorId || categoryId.startsWith(`${ancestorId}${CATEGORY_SEPARATOR}`);
}

export function attributesForCategory<Definition extends AttributeDefinition>(
	definitions: readonly Definition[],
	categoryId: string,
): Definition[] {
	return definitions.filter(
		(definition) => definition.categoryId === null || isWithinCategory(categoryId, definition.categoryId),
	);
}

function readNumber(raw: unknown): number | null {
	if (typeof raw === "number") {
		return Number.isFinite(raw) ? raw : null;
	}
	if (typeof raw !== "string" || raw.trim() === "") {
		return null;
	}
	const parsed = Number(raw);
	return Number.isFinite(parsed) ? parsed : null;
}

function isBlank(raw: unknown): boolean {
	return raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "");
}

export type ParsedAttribute =
	| { readonly ok: true; readonly value: AttributeValue }
	| { readonly ok: false; readonly issue: AttributeIssue };

function accepted(value: AttributeValue): ParsedAttribute {
	return { ok: true, value };
}

function rejected(issue: AttributeIssue): ParsedAttribute {
	return { ok: false, issue };
}

export function parseAttributeValue(
	definition: AttributeDefinition,
	raw: unknown,
	currentYear: number,
): ParsedAttribute {
	switch (definition.type) {
		case AttributeType.Choice:
			return typeof raw === "string" && definition.options?.includes(raw)
				? accepted(raw)
				: rejected(AttributeIssue.InvalidChoice);
		case AttributeType.Text: {
			if (typeof raw !== "string") {
				return rejected(AttributeIssue.InvalidText);
			}
			const text = raw.trim();
			return text.length <= MAX_ATTRIBUTE_TEXT_LENGTH ? accepted(text) : rejected(AttributeIssue.InvalidText);
		}
		case AttributeType.Number:
		case AttributeType.Year: {
			const value = readNumber(raw);
			const isYear = definition.type === AttributeType.Year;
			if (value === null || (isYear && !Number.isInteger(value))) {
				return rejected(AttributeIssue.InvalidNumber);
			}
			const min = definition.min ?? (isYear ? EARLIEST_YEAR : null);
			const max = definition.max ?? (isYear ? currentYear + 1 : null);
			return (min !== null && value < min) || (max !== null && value > max)
				? rejected(AttributeIssue.OutOfRange)
				: accepted(value);
		}
	}
}

export function validateAttributes(
	definitions: readonly AttributeDefinition[],
	input: Readonly<Record<string, unknown>>,
	currentYear: number,
): AttributeValidation {
	const problems: AttributeProblem[] = [];
	const values: Record<string, AttributeValue> = {};
	const known = new Set(definitions.map((definition) => definition.key));

	for (const key of Object.keys(input)) {
		if (!known.has(key)) {
			problems.push({ key, issue: AttributeIssue.Unknown });
		}
	}
	for (const definition of definitions) {
		const raw = input[definition.key];
		if (isBlank(raw)) {
			if (definition.required) {
				problems.push({ key: definition.key, issue: AttributeIssue.Required });
			}
			continue;
		}
		const parsed = parseAttributeValue(definition, raw, currentYear);
		if (parsed.ok) {
			values[definition.key] = parsed.value;
		} else {
			problems.push({ key: definition.key, issue: parsed.issue });
		}
	}

	return problems.length > 0 ? { ok: false, problems } : { ok: true, values };
}

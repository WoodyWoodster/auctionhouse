import { describe, expect, it } from "vitest";
import {
	type AttributeDefinition,
	AttributeIssue,
	AttributeType,
	attributesForCategory,
	isWithinCategory,
	validateAttributes,
} from "./verticals";

const YEAR = 2026;

function definition(overrides: Partial<AttributeDefinition> & Pick<AttributeDefinition, "key" | "type">): AttributeDefinition {
	return {
		label: overrides.key,
		categoryId: null,
		required: false,
		facetable: false,
		options: null,
		unit: null,
		min: null,
		max: null,
		...overrides,
	};
}

const brand = definition({ key: "brand", type: AttributeType.Text, required: true });
const handedness = definition({
	key: "handedness",
	type: AttributeType.Choice,
	options: ["Right", "Left"],
	categoryId: "music-gear/guitars",
});
const wattage = definition({ key: "wattage", type: AttributeType.Number, min: 1, max: 1000 });
const year = definition({ key: "year", type: AttributeType.Year });

describe("category scope", () => {
	it("treats a category as inside itself and its ancestors only", () => {
		expect(isWithinCategory("music-gear/guitars/electric", "music-gear/guitars")).toBe(true);
		expect(isWithinCategory("music-gear/guitars", "music-gear/guitars")).toBe(true);
		expect(isWithinCategory("music-gear/guitars-and-basses", "music-gear/guitars")).toBe(false);
		expect(isWithinCategory("music-gear", "music-gear/guitars")).toBe(false);
	});

	it("gives a category its own attributes plus those of its ancestors and the whole niche", () => {
		const all = [brand, handedness];
		expect(attributesForCategory(all, "music-gear/guitars/electric").map((d) => d.key)).toEqual(["brand", "handedness"]);
		expect(attributesForCategory(all, "music-gear/amps").map((d) => d.key)).toEqual(["brand"]);
	});
});

describe("validateAttributes", () => {
	it("accepts valid values, trims text and reads numbers typed as text", () => {
		const result = validateAttributes(
			[brand, handedness, wattage, year],
			{ brand: "  Fender ", handedness: "Left", wattage: "40", year: 1965 },
			YEAR,
		);
		expect(result).toEqual({ ok: true, values: { brand: "Fender", handedness: "Left", wattage: 40, year: 1965 } });
	});

	it("leaves out optional attributes that are blank", () => {
		expect(validateAttributes([brand, wattage], { brand: "Vox", wattage: "" }, YEAR)).toEqual({
			ok: true,
			values: { brand: "Vox" },
		});
	});

	it("reports every problem at once", () => {
		const result = validateAttributes(
			[brand, handedness, wattage, year],
			{ handedness: "Both", wattage: 5000, year: YEAR + 2, colour: "red" },
			YEAR,
		);
		expect(result).toEqual({
			ok: false,
			problems: [
				{ key: "colour", issue: AttributeIssue.Unknown },
				{ key: "brand", issue: AttributeIssue.Required },
				{ key: "handedness", issue: AttributeIssue.InvalidChoice },
				{ key: "wattage", issue: AttributeIssue.OutOfRange },
				{ key: "year", issue: AttributeIssue.OutOfRange },
			],
		});
	});

	it("rejects a year that is not a whole number and text that is too long", () => {
		expect(validateAttributes([year], { year: 1965.5 }, YEAR)).toEqual({
			ok: false,
			problems: [{ key: "year", issue: AttributeIssue.InvalidNumber }],
		});
		expect(validateAttributes([brand], { brand: "x".repeat(81) }, YEAR)).toEqual({
			ok: false,
			problems: [{ key: "brand", issue: AttributeIssue.InvalidText }],
		});
	});
});

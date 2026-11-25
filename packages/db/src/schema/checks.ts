import { sql } from "drizzle-orm";

export function oneOf(column: string, values: Readonly<Record<string, string>>) {
	const list = Object.values(values)
		.map((value) => `'${value}'`)
		.join(", ");
	return sql.raw(`"${column}" in (${list})`);
}

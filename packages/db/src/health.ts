import { sql } from "drizzle-orm";
import type { Database } from "./client";

export async function isReachable(db: Database): Promise<boolean> {
	const result = await db.execute(sql`select 1`);
	return result.rows.length === 1;
}

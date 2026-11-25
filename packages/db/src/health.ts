import { sql } from "drizzle-orm";
import type { Database } from "./client";

export async function readServerVersion(db: Database): Promise<string> {
	const result = await db.execute<{ server_version: string }>(sql`show server_version`);
	const row = result.rows[0];
	if (!row) {
		throw new Error("database returned no server version");
	}
	return row.server_version;
}

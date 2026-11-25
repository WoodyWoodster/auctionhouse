import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Client } from "pg";

export type Database = NodePgDatabase;

export async function withDatabase<T>(connectionString: string, run: (db: Database) => Promise<T>): Promise<T> {
	const client = new Client({ connectionString });
	await client.connect();
	try {
		return await run(drizzle(client));
	} finally {
		await client.end();
	}
}

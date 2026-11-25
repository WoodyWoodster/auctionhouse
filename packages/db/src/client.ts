import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Client } from "pg";

export type Database = NodePgDatabase;

export async function connectDatabase(connectionString: string): Promise<Database> {
	const client = new Client({ connectionString });
	await client.connect();
	return drizzle(client);
}

export async function withDatabase<T>(connectionString: string, run: (db: Database) => Promise<T>): Promise<T> {
	return run(await connectDatabase(connectionString));
}

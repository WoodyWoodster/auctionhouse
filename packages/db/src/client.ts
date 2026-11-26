import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Client } from "pg";

export type Database = NodePgDatabase;

export interface DatabaseConnection {
	readonly db: Database;
	close(): Promise<void>;
}

export async function openDatabase(connectionString: string): Promise<DatabaseConnection> {
	const client = new Client({ connectionString });
	let closing = false;
	// The Workers socket reports its own shutdown as an error; with no listener that would be an uncaught exception.
	client.on("error", (error) => {
		if (!closing) {
			console.error(JSON.stringify({ message: "database_connection_lost", error: String(error) }));
		}
	});
	const close = async () => {
		closing = true;
		await client.end();
	};
	try {
		await client.connect();
	} catch (error) {
		await close();
		throw error;
	}
	return { db: drizzle(client), close };
}

export async function withDatabase<T>(connectionString: string, run: (db: Database) => Promise<T>): Promise<T> {
	const connection = await openDatabase(connectionString);
	try {
		return await run(connection.db);
	} finally {
		await connection.close();
	}
}

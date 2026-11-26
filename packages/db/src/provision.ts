import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

const MAINTENANCE_DATABASE = "postgres";
const PROVISIONING_LOCK = "auctionhouse:provision-database";
const MIGRATIONS_FOLDER = fileURLToPath(new URL("../migrations", import.meta.url).href);

async function withClient<T>(connectionString: string, run: (client: Client) => Promise<T>): Promise<T> {
	const client = new Client({ connectionString });
	await client.connect();
	try {
		return await run(client);
	} finally {
		await client.end();
	}
}

function databaseName(connectionString: string): string {
	return decodeURIComponent(new URL(connectionString).pathname.slice(1));
}

function maintenanceUrl(connectionString: string): string {
	const url = new URL(connectionString);
	url.pathname = `/${MAINTENANCE_DATABASE}`;
	return url.toString();
}

async function createIfMissing(server: Client, name: string): Promise<void> {
	const existing = await server.query("select 1 from pg_database where datname = $1", [name]);
	if (existing.rowCount === 0) {
		await server.query(`create database ${server.escapeIdentifier(name)}`);
	}
}

export async function provisionDatabase(connectionString: string): Promise<void> {
	await withClient(maintenanceUrl(connectionString), async (server) => {
		await server.query("select pg_advisory_lock(hashtext($1))", [PROVISIONING_LOCK]);
		await createIfMissing(server, databaseName(connectionString));
		await withClient(connectionString, (client) => migrate(drizzle(client), { migrationsFolder: MIGRATIONS_FOLDER }));
	});
}

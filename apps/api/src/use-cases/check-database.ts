import { readServerVersion, withDatabase } from "@auctionhouse/db";

export interface DatabaseHealth {
	readonly primary: string;
	readonly read: string;
}

export async function checkDatabase(env: Pick<Env, "DB" | "DB_READ">): Promise<DatabaseHealth> {
	const [primary, read] = await Promise.all([
		withDatabase(env.DB.connectionString, readServerVersion),
		withDatabase(env.DB_READ.connectionString, readServerVersion),
	]);
	return { primary, read };
}

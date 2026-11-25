import { isReachable, withDatabase } from "@auctionhouse/db";

export interface DatabaseHealth {
	readonly primary: boolean;
	readonly read: boolean;
}

export async function checkDatabase(env: Pick<Env, "DB" | "DB_READ">): Promise<DatabaseHealth> {
	const [primary, read] = await Promise.all([
		withDatabase(env.DB.connectionString, isReachable),
		withDatabase(env.DB_READ.connectionString, isReachable),
	]);
	return { primary, read };
}

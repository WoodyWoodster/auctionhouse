import type { Database } from "@auctionhouse/db";

export interface SessionUser {
	readonly id: string;
	readonly name: string;
	readonly email: string;
}

export interface AppEnv {
	Bindings: Env;
	Variables: {
		db: Database;
		user: SessionUser;
	};
}

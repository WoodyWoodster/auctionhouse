import type { Database } from "@auctionhouse/db";
import type { CartOwner } from "./use-cases/cart-owner";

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
		cartOwner: CartOwner | null;
	};
}

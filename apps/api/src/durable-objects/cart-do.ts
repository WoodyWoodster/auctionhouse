import { MAX_CART_LINES } from "@auctionhouse/domain";
import { DurableObject } from "cloudflare:workers";

export const CartAddOutcome = {
	Added: "added",
	AlreadyInCart: "already_in_cart",
	Full: "full",
} as const;
export type CartAddOutcome = (typeof CartAddOutcome)[keyof typeof CartAddOutcome];

type LineRow = { listing_id: string };
type CountRow = { total: number };

export class CartDO extends DurableObject<Env> {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		this.ctx.storage.sql.exec(`
			CREATE TABLE IF NOT EXISTS lines (
				listing_id TEXT PRIMARY KEY,
				added_at INTEGER NOT NULL
			);
		`);
	}

	async add(listingId: string): Promise<CartAddOutcome> {
		return this.ctx.storage.transactionSync((): CartAddOutcome => {
			const existing = this.ctx.storage.sql
				.exec<LineRow>("SELECT listing_id FROM lines WHERE listing_id = ?", listingId)
				.toArray();
			if (existing.length > 0) {
				return CartAddOutcome.AlreadyInCart;
			}
			const { total } = this.ctx.storage.sql.exec<CountRow>("SELECT COUNT(*) AS total FROM lines").one();
			if (total >= MAX_CART_LINES) {
				return CartAddOutcome.Full;
			}
			this.ctx.storage.sql.exec("INSERT INTO lines (listing_id, added_at) VALUES (?, ?)", listingId, Date.now());
			return CartAddOutcome.Added;
		});
	}

	async remove(listingIds: readonly string[]): Promise<void> {
		this.ctx.storage.transactionSync(() => {
			for (const listingId of listingIds) {
				this.ctx.storage.sql.exec("DELETE FROM lines WHERE listing_id = ?", listingId);
			}
		});
	}

	async list(): Promise<string[]> {
		return this.ctx.storage.sql
			.exec<LineRow>("SELECT listing_id FROM lines ORDER BY added_at, listing_id")
			.toArray()
			.map((row) => row.listing_id);
	}
}

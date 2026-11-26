import { CommitOutcome, HoldOutcome, HoldState } from "@auctionhouse/domain";
import { DurableObject } from "cloudflare:workers";

export interface HoldRequest {
	readonly holdId: string;
	readonly cartId: string;
	readonly quantity: number;
	readonly ttlMs: number;
}

export interface HoldResult {
	readonly outcome: HoldOutcome;
	readonly available: number;
}

export interface ListingStatus {
	readonly quantity: number;
	readonly held: number;
	readonly available: number;
}

type QuantityRow = { quantity: number };
type HeldRow = { held: number };
type HoldRow = { quantity: number; state: HoldState; expires_at: number };
type NextExpiryRow = { next_expiry: number | null };
type WatcherRow = { cart_id: string };

export const WatcherKind = {
	Account: "account",
	Guest: "guest",
} as const;
export type WatcherKind = (typeof WatcherKind)[keyof typeof WatcherKind];

export const MAX_ACCOUNT_WATCHERS = 500;
export const MAX_GUEST_WATCHERS = 100;

interface WatcherPool {
	readonly table: string;
	readonly capacity: number;
}

const WATCHER_POOLS: Record<WatcherKind, WatcherPool> = {
	[WatcherKind.Account]: { table: "watchers", capacity: MAX_ACCOUNT_WATCHERS },
	[WatcherKind.Guest]: { table: "guest_watchers", capacity: MAX_GUEST_WATCHERS },
};

function assertPositiveInteger(value: number, label: string): void {
	if (!Number.isSafeInteger(value) || value <= 0) {
		throw new RangeError(`${label} must be a positive integer`);
	}
}

export class ListingDO extends DurableObject<Env> {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		this.ctx.storage.sql.exec(`
			CREATE TABLE IF NOT EXISTS stock (
				id INTEGER PRIMARY KEY CHECK (id = 1),
				quantity INTEGER NOT NULL CHECK (quantity >= 0)
			);
			CREATE TABLE IF NOT EXISTS holds (
				id TEXT PRIMARY KEY,
				cart_id TEXT NOT NULL,
				quantity INTEGER NOT NULL CHECK (quantity > 0),
				state TEXT NOT NULL,
				expires_at INTEGER NOT NULL
			);
			CREATE TABLE IF NOT EXISTS watchers (
				cart_id TEXT PRIMARY KEY,
				added_at INTEGER NOT NULL
			);
			CREATE TABLE IF NOT EXISTS guest_watchers (
				cart_id TEXT PRIMARY KEY,
				added_at INTEGER NOT NULL
			);
			INSERT OR IGNORE INTO stock (id, quantity) VALUES (1, 0);
		`);
	}

	async setQuantity(quantity: number): Promise<ListingStatus> {
		if (!Number.isSafeInteger(quantity) || quantity < 0) {
			throw new RangeError("quantity must be a non-negative integer");
		}
		this.ctx.storage.sql.exec("UPDATE stock SET quantity = ? WHERE id = 1", quantity);
		this.tellWatchers();
		return this.readStatus(Date.now());
	}

	async restock(quantity: number): Promise<ListingStatus | null> {
		if (!Number.isSafeInteger(quantity) || quantity < 0) {
			throw new RangeError("quantity must be a non-negative integer");
		}
		const now = Date.now();
		const status = this.ctx.storage.transactionSync((): ListingStatus | null => {
			if (quantity < this.readStatus(now).held) {
				return null;
			}
			this.ctx.storage.sql.exec("UPDATE stock SET quantity = ? WHERE id = 1", quantity);
			return this.readStatus(now);
		});
		if (status !== null) {
			this.tellWatchers();
		}
		return status;
	}

	async hold(request: HoldRequest): Promise<HoldResult> {
		assertPositiveInteger(request.quantity, "quantity");
		assertPositiveInteger(request.ttlMs, "ttlMs");
		const now = Date.now();

		const result = this.ctx.storage.transactionSync((): HoldResult => {
			const existing = this.findHold(request.holdId);
			if (existing && (existing.state === HoldState.Committed || existing.expires_at > now)) {
				return { outcome: HoldOutcome.Held, available: this.readStatus(now).available };
			}

			this.deleteExpiredHolds(now);
			const { available } = this.readStatus(now);
			if (available < request.quantity) {
				return { outcome: HoldOutcome.Unavailable, available };
			}

			this.ctx.storage.sql.exec(
				"INSERT INTO holds (id, cart_id, quantity, state, expires_at) VALUES (?, ?, ?, ?, ?)",
				request.holdId,
				request.cartId,
				request.quantity,
				HoldState.Active,
				now + request.ttlMs,
			);
			return { outcome: HoldOutcome.Held, available: available - request.quantity };
		});

		await this.scheduleNextExpiry();
		if (result.outcome === HoldOutcome.Held) {
			this.tellWatchers(request.cartId);
		}
		return result;
	}

	async commit(holdId: string): Promise<CommitOutcome> {
		const now = Date.now();
		const outcome = this.ctx.storage.transactionSync((): CommitOutcome => {
			const hold = this.findHold(holdId);
			if (!hold) {
				return CommitOutcome.NotFound;
			}
			if (hold.state === HoldState.Committed) {
				return CommitOutcome.Committed;
			}
			if (hold.expires_at <= now) {
				this.ctx.storage.sql.exec("DELETE FROM holds WHERE id = ?", holdId);
				return CommitOutcome.NotFound;
			}
			this.ctx.storage.sql.exec("UPDATE stock SET quantity = quantity - ? WHERE id = 1", hold.quantity);
			this.ctx.storage.sql.exec("UPDATE holds SET state = ? WHERE id = ?", HoldState.Committed, holdId);
			return CommitOutcome.Committed;
		});

		await this.scheduleNextExpiry();
		this.tellWatchers();
		return outcome;
	}

	async uncommit(holdId: string): Promise<void> {
		this.ctx.storage.transactionSync(() => {
			const hold = this.findHold(holdId);
			if (!hold || hold.state !== HoldState.Committed) {
				return;
			}
			this.ctx.storage.sql.exec("UPDATE stock SET quantity = quantity + ? WHERE id = 1", hold.quantity);
			this.ctx.storage.sql.exec("DELETE FROM holds WHERE id = ?", holdId);
		});
		this.tellWatchers();
	}

	async release(holdId: string): Promise<void> {
		this.ctx.storage.sql.exec("DELETE FROM holds WHERE id = ? AND state = ?", holdId, HoldState.Active);
		await this.scheduleNextExpiry();
		this.tellWatchers();
	}

	async status(): Promise<ListingStatus> {
		return this.readStatus(Date.now());
	}

	async availableTo(cartId: string): Promise<number> {
		const { quantity } = this.ctx.storage.sql.exec<QuantityRow>("SELECT quantity FROM stock WHERE id = 1").one();
		const { held } = this.ctx.storage.sql
			.exec<HeldRow>(
				"SELECT COALESCE(SUM(quantity), 0) AS held FROM holds WHERE state = ? AND expires_at > ? AND cart_id != ?",
				HoldState.Active,
				Date.now(),
				cartId,
			)
			.one();
		return quantity - held;
	}

	override async alarm(): Promise<void> {
		this.deleteExpiredHolds(Date.now());
		await this.scheduleNextExpiry();
		this.tellWatchers();
	}

	async watch(cartId: string, kind: WatcherKind): Promise<void> {
		const { table, capacity } = WATCHER_POOLS[kind];
		this.ctx.storage.sql.exec(`INSERT OR REPLACE INTO ${table} (cart_id, added_at) VALUES (?, ?)`, cartId, Date.now());
		this.ctx.storage.sql.exec(
			`DELETE FROM ${table} WHERE cart_id NOT IN (
				SELECT cart_id FROM ${table} ORDER BY added_at DESC, rowid DESC LIMIT ?
			)`,
			capacity,
		);
	}

	async unwatch(cartId: string): Promise<void> {
		for (const { table } of Object.values(WATCHER_POOLS)) {
			this.ctx.storage.sql.exec(`DELETE FROM ${table} WHERE cart_id = ?`, cartId);
		}
	}

	private tellWatchers(exceptCartId?: string): void {
		const watchers = Object.values(WATCHER_POOLS)
			.flatMap(({ table }) => this.ctx.storage.sql.exec<WatcherRow>(`SELECT cart_id FROM ${table}`).toArray())
			.filter((row) => row.cart_id !== exceptCartId);
		if (watchers.length === 0) {
			return;
		}
		this.ctx.waitUntil(
			Promise.allSettled(
				watchers.map((row) => this.env.CART.get(this.env.CART.idFromName(row.cart_id)).notifyChanged()),
			),
		);
	}

	private findHold(holdId: string): HoldRow | undefined {
		return this.ctx.storage.sql
			.exec<HoldRow>("SELECT quantity, state, expires_at FROM holds WHERE id = ?", holdId)
			.toArray()[0];
	}

	private deleteExpiredHolds(now: number): void {
		this.ctx.storage.sql.exec("DELETE FROM holds WHERE state = ? AND expires_at <= ?", HoldState.Active, now);
	}

	private readStatus(now: number): ListingStatus {
		const { quantity } = this.ctx.storage.sql.exec<QuantityRow>("SELECT quantity FROM stock WHERE id = 1").one();
		const { held } = this.ctx.storage.sql
			.exec<HeldRow>(
				"SELECT COALESCE(SUM(quantity), 0) AS held FROM holds WHERE state = ? AND expires_at > ?",
				HoldState.Active,
				now,
			)
			.one();
		return { quantity, held, available: quantity - held };
	}

	private async scheduleNextExpiry(): Promise<void> {
		const { next_expiry: nextExpiry } = this.ctx.storage.sql
			.exec<NextExpiryRow>("SELECT MIN(expires_at) AS next_expiry FROM holds WHERE state = ?", HoldState.Active)
			.one();
		if (nextExpiry === null) {
			await this.ctx.storage.deleteAlarm();
			return;
		}
		await this.ctx.storage.setAlarm(nextExpiry);
	}
}

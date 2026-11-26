import { MAX_CART_LINES } from "@auctionhouse/domain";
import { DurableObject } from "cloudflare:workers";

export const CartAddOutcome = {
	Added: "added",
	AlreadyInCart: "already_in_cart",
	Full: "full",
} as const;
export type CartAddOutcome = (typeof CartAddOutcome)[keyof typeof CartAddOutcome];

export const CartMessage = {
	Changed: "changed",
} as const;

const MAX_LIVE_CONNECTIONS = 8;
const UPGRADE_HEADER = "upgrade";
const WEBSOCKET_PROTOCOL = "websocket";
const SWITCHING_PROTOCOLS = 101;
const NORMAL_CLOSURE = 1000;
const TRY_AGAIN_LATER = 1013;

type LineRow = { listing_id: string };
type CountRow = { total: number };

export class CartDO extends DurableObject<Env> {
	private hasLinesTable: boolean;

	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		const { total } = this.ctx.storage.sql
			.exec<CountRow>("SELECT COUNT(*) AS total FROM sqlite_master WHERE type = 'table' AND name = 'lines'")
			.one();
		this.hasLinesTable = total > 0;
	}

	override async fetch(request: Request): Promise<Response> {
		if (request.headers.get(UPGRADE_HEADER)?.toLowerCase() !== WEBSOCKET_PROTOCOL) {
			return new Response(null, { status: 426 });
		}
		const { 0: client, 1: server } = new WebSocketPair();
		this.ctx.acceptWebSocket(server);
		if (this.ctx.getWebSockets().length > MAX_LIVE_CONNECTIONS) {
			server.close(TRY_AGAIN_LATER);
		}
		return new Response(null, { status: SWITCHING_PROTOCOLS, webSocket: client });
	}

	override webSocketClose(socket: WebSocket): void {
		socket.close(NORMAL_CLOSURE);
	}

	override async alarm(): Promise<void> {
		await this.discard();
	}

	async notifyChanged(): Promise<void> {
		const message = JSON.stringify({ type: CartMessage.Changed });
		for (const socket of this.ctx.getWebSockets()) {
			try {
				socket.send(message);
			} catch {
				socket.close(NORMAL_CLOSURE);
			}
		}
	}

	async add(listingId: string, discardAfterMs?: number): Promise<CartAddOutcome> {
		this.createLinesTable();
		const outcome = this.ctx.storage.transactionSync(() => this.insertLine(listingId));
		if (discardAfterMs !== undefined) {
			await this.ctx.storage.setAlarm(Date.now() + discardAfterMs);
		}
		if (outcome === CartAddOutcome.Added) {
			await this.notifyChanged();
		}
		return outcome;
	}

	async addAll(listingIds: readonly string[]): Promise<CartAddOutcome[]> {
		this.createLinesTable();
		const outcomes = this.ctx.storage.transactionSync(() => listingIds.map((listingId) => this.insertLine(listingId)));
		if (outcomes.includes(CartAddOutcome.Added)) {
			await this.notifyChanged();
		}
		return outcomes;
	}

	async remove(listingIds: readonly string[]): Promise<void> {
		if (!this.hasLinesTable) {
			return;
		}
		this.ctx.storage.transactionSync(() => {
			for (const listingId of listingIds) {
				this.ctx.storage.sql.exec("DELETE FROM lines WHERE listing_id = ?", listingId);
			}
		});
		await this.notifyChanged();
	}

	async list(): Promise<string[]> {
		if (!this.hasLinesTable) {
			return [];
		}
		return this.ctx.storage.sql
			.exec<LineRow>("SELECT listing_id FROM lines ORDER BY added_at, listing_id")
			.toArray()
			.map((row) => row.listing_id);
	}

	async discard(): Promise<void> {
		const cartKey = this.ctx.id.name;
		if (cartKey !== undefined) {
			const listingIds = await this.list();
			await Promise.all(
				listingIds.map((listingId) => this.env.LISTING.get(this.env.LISTING.idFromName(listingId)).unwatch(cartKey)),
			);
		}
		await this.ctx.storage.deleteAll();
		this.hasLinesTable = false;
		for (const socket of this.ctx.getWebSockets()) {
			socket.close(NORMAL_CLOSURE);
		}
	}

	private createLinesTable(): void {
		if (this.hasLinesTable) {
			return;
		}
		this.ctx.storage.sql.exec(`
			CREATE TABLE IF NOT EXISTS lines (
				listing_id TEXT PRIMARY KEY,
				added_at INTEGER NOT NULL
			);
		`);
		this.hasLinesTable = true;
	}

	private insertLine(listingId: string): CartAddOutcome {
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
	}
}

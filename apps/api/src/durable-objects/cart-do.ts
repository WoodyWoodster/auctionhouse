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
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		this.ctx.storage.sql.exec(`
			CREATE TABLE IF NOT EXISTS lines (
				listing_id TEXT PRIMARY KEY,
				added_at INTEGER NOT NULL
			);
		`);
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

	async add(listingId: string): Promise<CartAddOutcome> {
		const outcome = this.insertLine(listingId);
		if (outcome === CartAddOutcome.Added) {
			await this.notifyChanged();
		}
		return outcome;
	}

	private insertLine(listingId: string): CartAddOutcome {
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
		await this.notifyChanged();
	}

	async list(): Promise<string[]> {
		return this.ctx.storage.sql
			.exec<LineRow>("SELECT listing_id FROM lines ORDER BY added_at, listing_id")
			.toArray()
			.map((row) => row.listing_id);
	}
}

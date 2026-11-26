import {
	type Database,
	findOrderDetails,
	findSubOrderContext,
	type LedgerEntry,
	listLedgerEntries,
	listSellerDebts,
	schema,
} from "@auctionhouse/db";
import {
	Currency,
	type LedgerEntryType,
	ListingCondition,
	ListingStatus,
	Region,
	type SubOrderStatus,
	TraderStatus,
} from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { closeDispute, openDispute } from "../src/use-cases/disputes";
import { confirmDelivery, markShipped, refundSubOrder } from "../src/use-cases/fulfil-order";
import { settleCheckout } from "../src/use-cases/settle-checkout";
import { startCheckout } from "../src/use-cases/start-checkout";
import { type FakePayments, fakePayments } from "./fake-payments";
import { type FakeScheduler, fakeScheduler } from "./fake-scheduler";
import { CERAMICS_ROW } from "./fixtures";

const DEFAULT_PRICE = 3200;
const SHIPPING = 600;
export const SHARE = 3534;

export interface Sale {
	readonly orderId: string;
	readonly subOrderId: string;
	readonly buyerId: string;
	readonly chargeId: string;
	readonly totalMinorUnits: number;
	readonly commissionMinorUnits: number;
	readonly shareMinorUnits: number;
}

export interface SaleOptions {
	readonly priceMinorUnits?: number;
	readonly currency?: Currency;
}

export interface Shop {
	readonly db: Database;
	readonly payments: FakePayments;
	readonly scheduler: FakeScheduler;
	readonly sellerId: string;
	readonly sellerUserId: string;
	sell(options?: SaleOptions): Promise<Sale>;
	ship(sale: Sale): Promise<void>;
	deliver(sale: Sale): Promise<void>;
	status(sale: Sale): Promise<SubOrderStatus | undefined>;
	owed(currency?: Currency): Promise<number>;
	ledger(sale: Sale, type?: LedgerEntryType): Promise<LedgerEntry[]>;
	ledgerTotal(sale: Sale): Promise<number>;
}

export async function newUser(db: Database): Promise<string> {
	const id = crypto.randomUUID();
	await db.insert(schema.user).values({ id, name: "Test User", email: `${id}@example.com` });
	return id;
}

export async function newPayableSeller(db: Database): Promise<{ sellerId: string; sellerUserId: string }> {
	const sellerUserId = await newUser(db);
	const sellers = await db
		.insert(schema.seller)
		.values({
			userId: sellerUserId,
			displayName: "Kiln and Clay",
			region: Region.US,
			traderStatus: TraderStatus.Private,
			stripeAccountId: `acct_fake_${sellerUserId}`,
			transfersActive: true,
		})
		.returning({ id: schema.seller.id });
	const seller = sellers[0];
	if (!seller) throw new Error("seller was not created");
	return { sellerId: seller.id, sellerUserId };
}

async function newListing(db: Database, sellerId: string, options: SaleOptions): Promise<string> {
	const listings = await db
		.insert(schema.listing)
		.values({
			sellerId,
			title: "Hand-thrown stoneware mug",
			description: "Speckled glaze.",
			condition: ListingCondition.New,
			...CERAMICS_ROW,
			status: ListingStatus.Active,
			currency: options.currency ?? Currency.USD,
			priceMinorUnits: options.priceMinorUnits ?? DEFAULT_PRICE,
			shippingMinorUnits: SHIPPING,
			quantity: 1,
		})
		.returning({ id: schema.listing.id });
	const listing = listings[0];
	if (!listing) throw new Error("listing was not created");
	await env.LISTING.get(env.LISTING.idFromName(listing.id)).setQuantity(1);
	return listing.id;
}

async function sellOne(db: Database, payments: FakePayments, sellerId: string, options: SaleOptions): Promise<Sale> {
	const buyerId = await newUser(db);
	const started = await startCheckout(db, env.LISTING, payments, {
		buyerId,
		listingIds: [await newListing(db, sellerId, options)],
		successUrl: (orderId) => `https://app.example/orders/${orderId}`,
		cancelUrl: (orderId) => `https://app.example/orders/${orderId}`,
	});
	const sessionId = started.url.replace("https://pay.example/", "");
	payments.pay(sessionId);
	await settleCheckout(db, env.LISTING, env.CART, payments, sessionId);
	const subOrder = (await findOrderDetails(db, started.orderId))?.subOrders[0];
	if (!subOrder) throw new Error("sub-order was not created");
	return {
		orderId: started.orderId,
		subOrderId: subOrder.id,
		buyerId,
		chargeId: `ch_fake_${started.orderId}`,
		totalMinorUnits: subOrder.itemsMinorUnits + subOrder.shippingMinorUnits,
		commissionMinorUnits: subOrder.commissionMinorUnits,
		shareMinorUnits: subOrder.sellerTransferMinorUnits,
	};
}

export function openShop(db: Database, seller: { readonly sellerId: string; readonly sellerUserId: string }): Shop {
	const payments = fakePayments();
	const scheduler = fakeScheduler();
	const ledger = async (sale: Sale, type?: LedgerEntryType) =>
		(await listLedgerEntries(db, sale.orderId)).filter((entry) => type === undefined || entry.type === type);
	const ship = (sale: Sale) =>
		markShipped(db, scheduler, null, {
			sellerUserId: seller.sellerUserId,
			subOrderId: sale.subOrderId,
			trackingNumber: "1Z999",
		});

	return {
		db,
		payments,
		scheduler,
		...seller,
		sell: (options = {}) => sellOne(db, payments, seller.sellerId, options),
		ship,
		async deliver(sale) {
			await ship(sale);
			await confirmDelivery(db, payments, scheduler, { buyerId: sale.buyerId, subOrderId: sale.subOrderId });
		},
		status: async (sale) => (await findSubOrderContext(db, sale.subOrderId))?.subOrder.status,
		async owed(currency = Currency.USD) {
			const debts = await listSellerDebts(db, seller.sellerId);
			return debts.find((debt) => debt.currency === currency)?.owedMinorUnits ?? 0;
		},
		ledger,
		ledgerTotal: async (sale) => (await ledger(sale)).reduce((sum, entry) => sum + entry.amountMinorUnits, 0),
	};
}

export function notice(sale: Sale) {
	return { chargeId: sale.chargeId, disputeId: `dp_fake_${sale.orderId}`, amountMinorUnits: sale.totalMinorUnits };
}

export function chargeback(shop: Shop, sale: Sale) {
	return openDispute(shop.db, shop.payments, { ...notice(sale), fundsWithdrawn: true });
}

export function settleDispute(shop: Shop, sale: Sale, won: boolean) {
	return closeDispute(shop.db, shop.payments, { ...notice(sale), won });
}

export function transfersFor(shop: Shop, sale: Sale): number[] {
	return shop.payments.transfers
		.filter((transfer) => transfer.orderId === sale.orderId)
		.map((transfer) => transfer.amountMinorUnits);
}

export async function amounts(shop: Shop, sale: Sale, type: LedgerEntryType): Promise<number[]> {
	return (await shop.ledger(sale, type)).map((entry) => entry.amountMinorUnits);
}

export async function owing(shop: Shop, owedMinorUnits = SHARE): Promise<Sale> {
	const sale = await shop.sell();
	await shop.deliver(sale);
	shop.payments.reversibleMinorUnits = SHARE - owedMinorUnits;
	await refundSubOrder(shop.db, shop.payments, sale.subOrderId);
	shop.payments.reversibleMinorUnits = null;
	return sale;
}

import {
	type Database,
	findListingById,
	findListingsByIds,
	findSellerById,
	findSellersByIds,
	type Listing,
	listListingImages,
} from "@auctionhouse/db";
import { Currency, ListingStatus } from "@auctionhouse/domain";
import { CartAddOutcome } from "../durable-objects/cart-do";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { PaymentsGateway } from "./ports";
import { type StartedCheckout, startCheckout } from "./start-checkout";

type Carts = Env["CART"];
type Listings = Env["LISTING"];

export interface CartItem {
	readonly listing: Listing;
	readonly imageStorageKey: string | null;
	readonly reserved: boolean;
	readonly purchasable: boolean;
}

export interface CartSellerGroup {
	readonly sellerId: string;
	readonly sellerName: string;
	readonly currency: Currency;
	readonly items: readonly CartItem[];
	readonly itemsMinorUnits: number;
	readonly shippingMinorUnits: number;
}

export interface CartPayment {
	readonly currency: Currency;
	readonly purchasableCount: number;
	readonly totalMinorUnits: number;
}

export interface CartView {
	readonly groups: readonly CartSellerGroup[];
	readonly itemCount: number;
	readonly currency: Currency | null;
	readonly purchasableCount: number;
	readonly totalMinorUnits: number;
	readonly payments: readonly CartPayment[];
}

function cartOf(carts: Carts, userId: string) {
	return carts.get(carts.idFromName(userId));
}

export async function addToCart(
	db: Database,
	carts: Carts,
	stock: Listings,
	userId: string,
	listingId: string,
): Promise<void> {
	const listing = await findListingById(db, listingId);
	if (!listing || listing.status !== ListingStatus.Active) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const seller = await findSellerById(db, listing.sellerId);
	if (seller?.userId === userId) {
		throw new UseCaseError(UseCaseErrorCode.OwnListing);
	}
	if ((await cartOf(carts, userId).add(listingId)) === CartAddOutcome.Full) {
		throw new UseCaseError(UseCaseErrorCode.CartFull);
	}
	await stock.get(stock.idFromName(listingId)).watch(userId);
}

export async function removeFromCart(carts: Carts, stock: Listings, userId: string, listingId: string): Promise<void> {
	await cartOf(carts, userId).remove([listingId]);
	await stock.get(stock.idFromName(listingId)).unwatch(userId);
}

async function reservedByOthers(stock: Listings, listings: readonly Listing[], userId: string): Promise<Set<string>> {
	const active = listings.filter((listing) => listing.status === ListingStatus.Active);
	const available = await Promise.all(
		active.map((listing) => stock.get(stock.idFromName(listing.id)).availableTo(userId)),
	);
	return new Set(active.filter((_, index) => (available[index] ?? 0) < 1).map((listing) => listing.id));
}

export async function viewCart(db: Database, carts: Carts, stock: Listings, userId: string): Promise<CartView> {
	const listingIds = await cartOf(carts, userId).list();
	const listings = await findListingsByIds(db, listingIds);
	const reserved = await reservedByOthers(stock, listings, userId);
	const sellers = await findSellersByIds(db, [...new Set(listings.map((listing) => listing.sellerId))]);
	const images = await listListingImages(db, listingIds);

	const groups: CartSellerGroup[] = [];
	for (const seller of sellers) {
		const items = listingIds
			.map((listingId) => listings.find((listing) => listing.id === listingId))
			.filter((listing): listing is Listing => listing !== undefined && listing.sellerId === seller.id)
			.map((listing) => ({
				listing,
				imageStorageKey: images.find((image) => image.listingId === listing.id)?.storageKey ?? null,
				reserved: reserved.has(listing.id),
				purchasable:
					listing.status === ListingStatus.Active && seller.userId !== userId && !reserved.has(listing.id),
			}));
		const purchasable = items.filter((item) => item.purchasable);
		groups.push({
			sellerId: seller.id,
			sellerName: seller.displayName,
			currency: items[0]?.listing.currency ?? Currency.USD,
			items,
			itemsMinorUnits: purchasable.reduce((sum, item) => sum + item.listing.priceMinorUnits, 0),
			shippingMinorUnits: purchasable.reduce((sum, item) => sum + item.listing.shippingMinorUnits, 0),
		});
	}

	const payments: CartPayment[] = [];
	for (const group of groups) {
		const purchasableCount = group.items.filter((item) => item.purchasable).length;
		if (purchasableCount === 0) {
			continue;
		}
		const existing = payments.findIndex((payment) => payment.currency === group.currency);
		const previous = payments[existing];
		const payment = {
			currency: group.currency,
			purchasableCount: (previous?.purchasableCount ?? 0) + purchasableCount,
			totalMinorUnits: (previous?.totalMinorUnits ?? 0) + group.itemsMinorUnits + group.shippingMinorUnits,
		};
		if (existing === -1) {
			payments.push(payment);
		} else {
			payments[existing] = payment;
		}
	}
	const first = payments[0];

	return {
		groups,
		itemCount: groups.reduce((sum, group) => sum + group.items.length, 0),
		currency: first?.currency ?? null,
		purchasableCount: first?.purchasableCount ?? 0,
		totalMinorUnits: first?.totalMinorUnits ?? 0,
		payments,
	};
}

export async function checkOutCart(
	db: Database,
	carts: Carts,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	input: {
		readonly buyerId: string;
		readonly currency?: Currency | undefined;
		readonly successUrl: (orderId: string) => string;
		readonly cancelUrl: (orderId: string) => string;
	},
): Promise<StartedCheckout> {
	const view = await viewCart(db, carts, listings, input.buyerId);
	const currency = input.currency ?? view.currency;
	const listingIds = view.groups
		.filter((group) => group.currency === currency)
		.flatMap((group) => group.items.filter((item) => item.purchasable).map((item) => item.listing.id));
	return startCheckout(db, listings, payments, { ...input, listingIds });
}

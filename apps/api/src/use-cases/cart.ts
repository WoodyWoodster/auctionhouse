import {
	type Database,
	findListingById,
	findListingsByIds,
	findSellerById,
	findSellersByIds,
	type Listing,
	listListingImages,
} from "@auctionhouse/db";
import { ListingStatus } from "@auctionhouse/domain";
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
	readonly items: readonly CartItem[];
	readonly itemsMinorUnits: number;
	readonly shippingMinorUnits: number;
}

export interface CartView {
	readonly groups: readonly CartSellerGroup[];
	readonly itemCount: number;
	readonly purchasableCount: number;
	readonly totalMinorUnits: number;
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
			items,
			itemsMinorUnits: purchasable.reduce((sum, item) => sum + item.listing.priceMinorUnits, 0),
			shippingMinorUnits: purchasable.reduce((sum, item) => sum + item.listing.shippingMinorUnits, 0),
		});
	}

	return {
		groups,
		itemCount: groups.reduce((sum, group) => sum + group.items.length, 0),
		purchasableCount: groups.reduce((sum, group) => sum + group.items.filter((item) => item.purchasable).length, 0),
		totalMinorUnits: groups.reduce((sum, group) => sum + group.itemsMinorUnits + group.shippingMinorUnits, 0),
	};
}

export async function checkOutCart(
	db: Database,
	carts: Carts,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	input: {
		readonly buyerId: string;
		readonly successUrl: (orderId: string) => string;
		readonly cancelUrl: (orderId: string) => string;
	},
): Promise<StartedCheckout> {
	const view = await viewCart(db, carts, listings, input.buyerId);
	const listingIds = view.groups.flatMap((group) =>
		group.items.filter((item) => item.purchasable).map((item) => item.listing.id),
	);
	return startCheckout(db, listings, payments, { ...input, listingIds });
}

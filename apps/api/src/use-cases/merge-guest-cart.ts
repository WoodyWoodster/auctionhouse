import { type Database, findListingsByIds, findSellersByIds } from "@auctionhouse/db";
import { ListingStatus } from "@auctionhouse/domain";
import { CartAddOutcome } from "../durable-objects/cart-do";
import { cartKeyOf, cartOf, guestCart, userCart } from "./cart-owner";

export interface CartMerge {
	readonly addedListingIds: readonly string[];
	readonly droppedListingIds: readonly string[];
}

export const NOTHING_MERGED: CartMerge = { addedListingIds: [], droppedListingIds: [] };

async function buyableBy(db: Database, userId: string, listingIds: readonly string[]): Promise<string[]> {
	const active = (await findListingsByIds(db, listingIds)).filter((listing) => listing.status === ListingStatus.Active);
	const sellers = await findSellersByIds(db, [...new Set(active.map((listing) => listing.sellerId))]);
	const ownSellerIds = new Set(sellers.filter((seller) => seller.userId === userId).map((seller) => seller.id));
	const buyable = new Set(active.filter((listing) => !ownSellerIds.has(listing.sellerId)).map((listing) => listing.id));
	return listingIds.filter((listingId) => buyable.has(listingId));
}

export async function mergeGuestCart(
	db: Database,
	carts: Env["CART"],
	stock: Env["LISTING"],
	userId: string,
	guestId: string,
): Promise<CartMerge> {
	const account = userCart(userId);
	const guest = cartOf(carts, guestCart(guestId));
	const guestListingIds = await guest.list();
	const wanted = await buyableBy(db, userId, guestListingIds);
	const outcomes = wanted.length === 0 ? [] : await cartOf(carts, account).addAll(wanted);
	const added = wanted.filter((_, index) => outcomes[index] === CartAddOutcome.Added);
	const refused = new Set(wanted.filter((_, index) => outcomes[index] === CartAddOutcome.Full));
	await Promise.all(added.map((listingId) => stock.get(stock.idFromName(listingId)).watch(cartKeyOf(account))));
	await guest.discard();
	return {
		addedListingIds: added,
		droppedListingIds: guestListingIds.filter((listingId) => !wanted.includes(listingId) || refused.has(listingId)),
	};
}

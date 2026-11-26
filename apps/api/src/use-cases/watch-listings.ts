import { WatcherKind } from "../durable-objects/listing-do";
import { type CartOwner, CartOwnerKind, cartKeyOf } from "./cart-owner";

function watcherKindOf(owner: CartOwner): WatcherKind | null {
	if (owner.kind === CartOwnerKind.User) {
		return WatcherKind.Account;
	}
	return owner.established ? WatcherKind.Guest : null;
}

export async function watchListings(
	stock: Env["LISTING"],
	owner: CartOwner,
	listingIds: readonly string[],
): Promise<void> {
	const kind = watcherKindOf(owner);
	if (kind === null) {
		return;
	}
	const cartKey = cartKeyOf(owner);
	await Promise.all(listingIds.map((listingId) => stock.get(stock.idFromName(listingId)).watch(cartKey, kind)));
}

export const CartOwnerKind = {
	User: "user",
	Guest: "guest",
} as const;
export type CartOwnerKind = (typeof CartOwnerKind)[keyof typeof CartOwnerKind];

export interface UserCartOwner {
	readonly kind: typeof CartOwnerKind.User;
	readonly userId: string;
}

export interface GuestCartOwner {
	readonly kind: typeof CartOwnerKind.Guest;
	readonly guestId: string;
	readonly established: boolean;
}

export type CartOwner = UserCartOwner | GuestCartOwner;

const GUEST_CART_KEY_PREFIX = "guest:";

export function userCart(userId: string): UserCartOwner {
	return { kind: CartOwnerKind.User, userId };
}

export function returningGuestCart(guestId: string): GuestCartOwner {
	return { kind: CartOwnerKind.Guest, guestId, established: true };
}

export function newGuestCart(): GuestCartOwner {
	return { kind: CartOwnerKind.Guest, guestId: crypto.randomUUID(), established: false };
}

export function cartKeyOf(owner: CartOwner): string {
	return owner.kind === CartOwnerKind.User ? owner.userId : `${GUEST_CART_KEY_PREFIX}${owner.guestId}`;
}

export function cartOf(carts: Env["CART"], owner: CartOwner) {
	return carts.get(carts.idFromName(cartKeyOf(owner)));
}

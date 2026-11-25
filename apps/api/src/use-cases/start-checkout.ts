import {
	attachCheckoutSession,
	cancelPendingOrder,
	type Database,
	findListingById,
	findSellerById,
	insertPendingOrder,
	listPendingCheckouts,
	PendingOrderLimitError,
} from "@auctionhouse/db";
import {
	CHECKOUT_HOLD_TTL_MS,
	CHECKOUT_SESSION_TTL_MS,
	HoldOutcome,
	LAUNCH_FEE_RULE,
	ListingStatus,
	MAX_PENDING_CHECKOUTS_PER_BUYER,
	splitSubOrder,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { CheckoutLine, PaymentsGateway } from "./ports";
import { abandonCheckout } from "./settle-checkout";

const SHIPPING_LINE_NAME = "Shipping";
const SINGLE_ITEM_QUANTITY = 1;
const FIRST_ATTEMPT = 1;

export interface StartCheckoutInput {
	readonly buyerId: string;
	readonly listingId: string;
	readonly successUrl: (orderId: string) => string;
	readonly cancelUrl: (orderId: string) => string;
}

export interface StartedCheckout {
	readonly orderId: string;
	readonly url: string;
}

export function holdIdFor(orderId: string, listingId: string): string {
	return `${orderId}:${listingId}`;
}

export async function startCheckout(
	db: Database,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	input: StartCheckoutInput,
): Promise<StartedCheckout> {
	const listing = await findListingById(db, input.listingId);
	if (!listing || listing.status !== ListingStatus.Active) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const seller = await findSellerById(db, listing.sellerId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	if (seller.userId === input.buyerId) {
		throw new UseCaseError(UseCaseErrorCode.OwnListing);
	}

	let pendingElsewhere = 0;
	for (const pending of await listPendingCheckouts(db, input.buyerId)) {
		if (!pending.listingIds.includes(listing.id)) {
			pendingElsewhere += 1;
			continue;
		}
		if (pending.stripeCheckoutSessionId) {
			try {
				await payments.expireCheckout(pending.stripeCheckoutSessionId);
			} catch {
				throw new UseCaseError(UseCaseErrorCode.CheckoutInProgress);
			}
		}
		await abandonCheckout(db, listings, pending.orderId);
	}
	if (pendingElsewhere >= MAX_PENDING_CHECKOUTS_PER_BUYER) {
		throw new UseCaseError(UseCaseErrorCode.TooManyPendingCheckouts);
	}

	const orderId = crypto.randomUUID();
	const holdId = holdIdFor(orderId, listing.id);
	const stock = listings.get(listings.idFromName(listing.id));
	const held = await stock.hold({
		holdId,
		cartId: input.buyerId,
		quantity: SINGLE_ITEM_QUANTITY,
		ttlMs: CHECKOUT_HOLD_TTL_MS,
	});
	if (held.outcome !== HoldOutcome.Held) {
		throw new UseCaseError(UseCaseErrorCode.ListingUnavailable);
	}

	try {
		const amounts = {
			itemsMinorUnits: listing.priceMinorUnits * SINGLE_ITEM_QUANTITY,
			shippingMinorUnits: listing.shippingMinorUnits,
		};
		await insertPendingOrder(
			db,
			{
				id: orderId,
				buyerId: input.buyerId,
				currency: listing.currency,
				totalMinorUnits: amounts.itemsMinorUnits + amounts.shippingMinorUnits,
				subOrders: [
					{
						sellerId: seller.id,
						...amounts,
						...splitSubOrder(amounts, LAUNCH_FEE_RULE),
						lines: [
							{
								listingId: listing.id,
								holdId,
								titleSnapshot: listing.title,
								quantity: SINGLE_ITEM_QUANTITY,
								unitPriceMinorUnits: listing.priceMinorUnits,
							},
						],
					},
				],

			},
			MAX_PENDING_CHECKOUTS_PER_BUYER,
		);

		const lines: CheckoutLine[] = [
			{ name: listing.title, unitAmountMinorUnits: listing.priceMinorUnits, quantity: SINGLE_ITEM_QUANTITY },
		];
		if (listing.shippingMinorUnits > 0) {
			lines.push({
				name: SHIPPING_LINE_NAME,
				unitAmountMinorUnits: listing.shippingMinorUnits,
				quantity: SINGLE_ITEM_QUANTITY,
			});
		}
		const session = await payments.createCheckout({
			orderId,
			attempt: FIRST_ATTEMPT,
			currency: listing.currency,
			lines,
			expiresAt: new Date(Date.now() + CHECKOUT_SESSION_TTL_MS),
			successUrl: input.successUrl(orderId),
			cancelUrl: input.cancelUrl(orderId),
		});
		await attachCheckoutSession(db, orderId, session.id);
		return { orderId, url: session.url };
	} catch (error) {
		await stock.release(holdId);
		await cancelPendingOrder(db, orderId);
		if (error instanceof PendingOrderLimitError) {
			throw new UseCaseError(UseCaseErrorCode.TooManyPendingCheckouts);
		}
		throw error;
	}
}

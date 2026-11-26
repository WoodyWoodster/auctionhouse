import {
	attachCheckoutSession,
	cancelPendingOrder,
	type Database,
	findListingsByIds,
	findSellersByIds,
	insertPendingOrder,
	listFeeRules,
	listRegionConfigs,
	type Listing,
	listPendingCheckouts,
	type NewSubOrder,
	PendingOrderLimitError,
	type Seller,
} from "@auctionhouse/db";
import {
	CHECKOUT_HOLD_TTL_MS,
	CHECKOUT_SESSION_TTL_MS,
	HoldOutcome,
	ListingStatus,
	MAX_CART_LINES,
	MAX_PENDING_CHECKOUTS_PER_BUYER,
	resolveFeeRule,
	splitSubOrder,
} from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { CheckoutLine, PaymentsGateway } from "./ports";
import { abandonCheckout } from "./settle-checkout";

const SINGLE_ITEM_QUANTITY = 1;
const FIRST_ATTEMPT = 1;

export interface StartCheckoutInput {
	readonly buyerId: string;
	readonly listingIds: readonly string[];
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

function shippingLineName(sellerName: string): string {
	return `Shipping from ${sellerName}`;
}

async function shipToCountries(db: Database, sellers: readonly Seller[]): Promise<string[]> {
	const regions = await listRegionConfigs(db);
	const perSeller = sellers.map(
		(seller) => regions.find((region) => region.region === seller.region && region.enabled)?.shipToCountries ?? [],
	);
	const shared = (perSeller[0] ?? []).filter((country) => perSeller.every((countries) => countries.includes(country)));
	if (shared.length === 0) {
		throw new UseCaseError(UseCaseErrorCode.ListingUnavailable);
	}
	return shared;
}

export async function startCheckout(
	db: Database,
	listings: Env["LISTING"],
	payments: PaymentsGateway,
	input: StartCheckoutInput,
): Promise<StartedCheckout> {
	const listingIds = [...new Set(input.listingIds)];
	if (listingIds.length === 0) {
		throw new UseCaseError(UseCaseErrorCode.CartEmpty);
	}
	if (listingIds.length > MAX_CART_LINES) {
		throw new UseCaseError(UseCaseErrorCode.CartFull);
	}

	const found = (await findListingsByIds(db, listingIds)).filter((listing) => listing.status === ListingStatus.Active);
	if (found.length !== listingIds.length) {
		throw new UseCaseError(
			listingIds.length === 1 ? UseCaseErrorCode.ListingNotFound : UseCaseErrorCode.ListingUnavailable,
		);
	}
	const currencies = new Set(found.map((listing) => listing.currency));
	const currency = found[0]?.currency;
	if (!currency || currencies.size !== 1) {
		throw new UseCaseError(UseCaseErrorCode.ListingUnavailable);
	}
	const sellers = await findSellersByIds(db, [...new Set(found.map((listing) => listing.sellerId))]);
	if (sellers.some((seller) => seller.userId === input.buyerId)) {
		throw new UseCaseError(UseCaseErrorCode.OwnListing);
	}

	const feeRules = await listFeeRules(db);
	const feeLines = new Map(
		found.map((listing) => {
			const seller = sellers.find((candidate) => candidate.id === listing.sellerId);
			const rule = seller && resolveFeeRule(feeRules, { region: seller.region, verticalId: listing.verticalId });
			if (!rule) {
				throw new Error(`no fee rule applies to listing ${listing.id}`);
			}
			return [listing.id, { grossMinorUnits: listing.priceMinorUnits + listing.shippingMinorUnits, rule }] as const;
		}),
	);

	let pendingElsewhere = 0;
	for (const pending of await listPendingCheckouts(db, input.buyerId)) {
		if (!pending.listingIds.some((listingId) => listingIds.includes(listingId))) {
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
	const stockFor = (listing: Listing) => listings.get(listings.idFromName(listing.id));
	const releaseAll = () => Promise.all(found.map((listing) => stockFor(listing).release(holdIdFor(orderId, listing.id))));

	const holds = await Promise.all(
		found.map((listing) =>
			stockFor(listing).hold({
				holdId: holdIdFor(orderId, listing.id),
				cartId: input.buyerId,
				quantity: SINGLE_ITEM_QUANTITY,
				ttlMs: CHECKOUT_HOLD_TTL_MS,
			}),
		),
	);
	if (holds.some((hold) => hold.outcome !== HoldOutcome.Held)) {
		await releaseAll();
		throw new UseCaseError(UseCaseErrorCode.ListingUnavailable);
	}

	try {
		const checkoutLines: CheckoutLine[] = [];
		const subOrders: NewSubOrder[] = [];
		for (const seller of sellers) {
			const sold = found.filter((listing) => listing.sellerId === seller.id);
			const amounts = {
				itemsMinorUnits: sold.reduce((sum, listing) => sum + listing.priceMinorUnits, 0),
				shippingMinorUnits: sold.reduce((sum, listing) => sum + listing.shippingMinorUnits, 0),
			};
			subOrders.push({
				sellerId: seller.id,
				...amounts,
				...splitSubOrder(sold.flatMap((listing) => feeLines.get(listing.id) ?? [])),
				lines: sold.map((listing) => ({
					listingId: listing.id,
					holdId: holdIdFor(orderId, listing.id),
					titleSnapshot: listing.title,
					quantity: SINGLE_ITEM_QUANTITY,
					unitPriceMinorUnits: listing.priceMinorUnits,
				})),
			});
			for (const listing of sold) {
				checkoutLines.push({
					name: listing.title,
					unitAmountMinorUnits: listing.priceMinorUnits,
					quantity: SINGLE_ITEM_QUANTITY,
				});
			}
			if (amounts.shippingMinorUnits > 0) {
				checkoutLines.push({
					name: shippingLineName(seller.displayName),
					unitAmountMinorUnits: amounts.shippingMinorUnits,
					quantity: SINGLE_ITEM_QUANTITY,
				});
			}
		}

		await insertPendingOrder(
			db,
			{
				id: orderId,
				buyerId: input.buyerId,
				currency,
				totalMinorUnits: subOrders.reduce((sum, sub) => sum + sub.itemsMinorUnits + sub.shippingMinorUnits, 0),
				subOrders,
			},
			MAX_PENDING_CHECKOUTS_PER_BUYER,
		);

		const session = await payments.createCheckout({
			orderId,
			attempt: FIRST_ATTEMPT,
			currency,
			lines: checkoutLines,
			shipToCountries: await shipToCountries(db, sellers),
			expiresAt: new Date(Date.now() + CHECKOUT_SESSION_TTL_MS),
			successUrl: input.successUrl(orderId),
			cancelUrl: input.cancelUrl(orderId),
		});
		await attachCheckoutSession(db, orderId, session.id);
		return { orderId, url: session.url };
	} catch (error) {
		await releaseAll();
		await cancelPendingOrder(db, orderId);
		if (error instanceof PendingOrderLimitError) {
			throw new UseCaseError(UseCaseErrorCode.TooManyPendingCheckouts);
		}
		throw error;
	}
}

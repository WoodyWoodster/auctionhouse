import {
	attachStripeAccount,
	type Database,
	findRegionConfig,
	findSellerByUserId,
	setTransfersActive,
} from "@auctionhouse/db";
import { UseCaseError, UseCaseErrorCode } from "./errors";
import type { PaymentsGateway } from "./ports";

export interface StartOnboardingInput {
	readonly userId: string;
	readonly email: string;
	readonly returnUrl: string;
	readonly refreshUrl: string;
}

export async function startSellerOnboarding(
	db: Database,
	payments: PaymentsGateway,
	input: StartOnboardingInput,
): Promise<string> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}

	let stripeAccountId = seller.stripeAccountId;
	if (!stripeAccountId) {
		const region = await findRegionConfig(db, seller.region);
		if (!region?.enabled) {
			throw new UseCaseError(UseCaseErrorCode.RegionUnavailable);
		}
		stripeAccountId = await payments.createSellerAccount({
			sellerId: seller.id,
			email: input.email,
			displayName: seller.displayName,
			country: region.sellerCountry,
			currency: region.currency,
		});
		await attachStripeAccount(db, seller.id, stripeAccountId);
	}

	return payments.createOnboardingLink({
		stripeAccountId,
		returnUrl: input.returnUrl,
		refreshUrl: input.refreshUrl,
	});
}

export async function refreshSellerPayoutStatus(
	db: Database,
	payments: PaymentsGateway,
	userId: string,
): Promise<boolean> {
	const seller = await findSellerByUserId(db, userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	if (!seller.stripeAccountId) {
		return false;
	}
	const active = await payments.canReceiveTransfers(seller.stripeAccountId);
	if (active !== seller.transfersActive) {
		await setTransfersActive(db, seller.stripeAccountId, active);
	}
	return active;
}

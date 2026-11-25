import {
	type Database,
	findReviewableSubOrder,
	insertReview,
	listReviewsForSeller,
	type PublicReview,
	type Review,
	summariseReviews,
} from "@auctionhouse/db";
import { UseCaseError, UseCaseErrorCode } from "./errors";

const SHOP_REVIEW_LIMIT = 50;

export async function leaveReview(
	db: Database,
	input: { readonly buyerId: string; readonly subOrderId: string; readonly rating: number; readonly body: string },
): Promise<Review> {
	const reviewable = await findReviewableSubOrder(db, input.subOrderId, input.buyerId);
	if (!reviewable) {
		throw new UseCaseError(UseCaseErrorCode.ReviewNotAllowed);
	}
	const created = await insertReview(db, { ...input, sellerId: reviewable.sellerId });
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.ReviewExists);
	}
	return created;
}

export interface ShopReviews {
	readonly count: number;
	readonly average: number | null;
	readonly reviews: readonly PublicReview[];
}

export async function viewShopReviews(db: Database, sellerId: string): Promise<ShopReviews> {
	const [summary, reviews] = await Promise.all([
		summariseReviews(db, sellerId),
		listReviewsForSeller(db, sellerId, SHOP_REVIEW_LIMIT),
	]);
	return { ...summary, reviews };
}

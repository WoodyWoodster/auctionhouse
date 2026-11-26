import {
	type Database,
	findRegionConfig,
	findSellerByUserId,
	findShippingProfile,
	insertDraftListing,
	type Listing,
	loadCatalogue,
} from "@auctionhouse/db";
import { attributesForCategory, validateAttributes } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export type ListingShipping = { readonly profileId: string } | { readonly minorUnits: number };

export interface CreateListingInput {
	readonly userId: string;
	readonly title: string;
	readonly description: string;
	readonly categoryId: string;
	readonly conditionGrade: string;
	readonly attributes: Readonly<Record<string, unknown>>;
	readonly declarationAccepted: boolean;
	readonly priceMinorUnits: number;
	readonly shipping: ListingShipping;
	readonly quantity: number;
}

async function resolveShipping(
	db: Database,
	sellerId: string,
	shipping: ListingShipping,
): Promise<{ shippingMinorUnits: number; shippingProfileId: string | null }> {
	if ("minorUnits" in shipping) {
		return { shippingMinorUnits: shipping.minorUnits, shippingProfileId: null };
	}
	const profile = await findShippingProfile(db, sellerId, shipping.profileId);
	if (!profile) {
		throw new UseCaseError(UseCaseErrorCode.ShippingProfileNotFound);
	}
	return { shippingMinorUnits: profile.priceMinorUnits, shippingProfileId: profile.id };
}

export async function createListing(db: Database, input: CreateListingInput, now: Date): Promise<Listing> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}

	const region = await findRegionConfig(db, seller.region);
	if (!region) {
		throw new UseCaseError(UseCaseErrorCode.RegionUnavailable);
	}

	const catalogue = await loadCatalogue(db);
	const category = catalogue.categories.find((row) => row.id === input.categoryId);
	const vertical = catalogue.verticals.find((row) => row.id === category?.verticalId);
	const isLeaf = !catalogue.categories.some((row) => row.parentId === input.categoryId);
	if (!category || !vertical || !isLeaf) {
		throw new UseCaseError(UseCaseErrorCode.CategoryNotFound);
	}
	const grade = catalogue.conditionGrades.find(
		(row) => row.verticalId === vertical.id && row.id === input.conditionGrade,
	);
	if (!grade) {
		throw new UseCaseError(UseCaseErrorCode.ConditionGradeInvalid);
	}
	if (vertical.declaration !== null && !input.declarationAccepted) {
		throw new UseCaseError(UseCaseErrorCode.DeclarationRequired);
	}
	const definitions = attributesForCategory(
		catalogue.attributes.filter((row) => row.verticalId === vertical.id),
		category.id,
	);
	const attributes = validateAttributes(definitions, input.attributes, now.getUTCFullYear());
	if (!attributes.ok) {
		throw new UseCaseError(UseCaseErrorCode.AttributesInvalid, { problems: attributes.problems });
	}

	const shipping = await resolveShipping(db, seller.id, input.shipping);

	return insertDraftListing(db, {
		sellerId: seller.id,
		title: input.title,
		description: input.description,
		verticalId: vertical.id,
		categoryId: category.id,
		condition: grade.condition,
		conditionGrade: grade.id,
		attributes: attributes.values,
		declarationAcceptedAt: vertical.declaration === null ? null : now,
		currency: region.currency,
		priceMinorUnits: input.priceMinorUnits,
		...shipping,
		quantity: input.quantity,
	});
}

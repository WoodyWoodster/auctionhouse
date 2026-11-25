import { type Database, findSellerByUserId, insertDraftListing, type Listing, loadCatalogue } from "@auctionhouse/db";
import { attributesForCategory, Currency, validateAttributes } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface CreateListingInput {
	readonly userId: string;
	readonly title: string;
	readonly description: string;
	readonly categoryId: string;
	readonly conditionGrade: string;
	readonly attributes: Readonly<Record<string, unknown>>;
	readonly declarationAccepted: boolean;
	readonly priceMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly quantity: number;
}

export async function createListing(db: Database, input: CreateListingInput, now: Date): Promise<Listing> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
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
		currency: Currency.USD,
		priceMinorUnits: input.priceMinorUnits,
		shippingMinorUnits: input.shippingMinorUnits,
		quantity: input.quantity,
	});
}

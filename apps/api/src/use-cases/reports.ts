import {
	type Database,
	dismissOpenReportsForListing,
	findListingById,
	findReport,
	findSellerByUserId,
	insertListingRestriction,
	insertReport,
	listReports,
	listRestrictionsForListings,
	type Report,
	type ReportSummary,
	removeListing,
	resolveOpenReportsForListing,
	resolveReport,
	restoreListing,
} from "@auctionhouse/db";
import { ListingStatus, ReportReason, ReportSource, ReportStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

const REPORT_QUEUE_LIMIT = 100;

export async function reportListing(
	db: Database,
	input: {
		readonly reporterId: string | null;
		readonly listingId: string;
		readonly reason: ReportReason;
		readonly details: string;
	},
): Promise<Report> {
	const listing = await findListingById(db, input.listingId);
	if (!listing || listing.status !== ListingStatus.Active) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const created = await insertReport(db, {
		...input,
		source: input.reporterId === null ? ReportSource.Automated : ReportSource.User,
	});
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.ReportExists);
	}
	return created;
}

export function viewReportQueue(db: Database, status: ReportStatus): Promise<ReportSummary[]> {
	return listReports(db, status, REPORT_QUEUE_LIMIT);
}

export async function dismissReport(
	db: Database,
	input: { readonly adminId: string; readonly reportId: string; readonly note: string },
): Promise<void> {
	if (!(await findReport(db, input.reportId))) {
		throw new UseCaseError(UseCaseErrorCode.ReportNotFound);
	}
	const resolved = await resolveReport(db, {
		reportId: input.reportId,
		status: ReportStatus.Dismissed,
		note: input.note,
		resolvedBy: input.adminId,
	});
	if (!resolved) {
		throw new UseCaseError(UseCaseErrorCode.ReportAlreadyResolved);
	}
}

export interface Takedown {
	readonly listingId: string;
	readonly wasAlreadyRemoved: boolean;
}

export async function takeDownListing(
	db: Database,
	stock: Env["LISTING"],
	input: { readonly adminId: string; readonly reportId: string; readonly statementOfReasons: string },
): Promise<Takedown> {
	const report = await findReport(db, input.reportId);
	if (!report) {
		throw new UseCaseError(UseCaseErrorCode.ReportNotFound);
	}
	if (report.status !== ReportStatus.Open) {
		throw new UseCaseError(UseCaseErrorCode.ReportAlreadyResolved);
	}
	const removedNow = await removeListing(db, report.listingId);
	if (removedNow) {
		await stock.get(stock.idFromName(report.listingId)).setQuantity(0);
	}
	await insertListingRestriction(db, {
		listingId: report.listingId,
		reportId: report.id,
		statementOfReasons: input.statementOfReasons,
		createdBy: input.adminId,
	});
	await resolveOpenReportsForListing(db, {
		listingId: report.listingId,
		note: input.statementOfReasons,
		resolvedBy: input.adminId,
	});
	return { listingId: report.listingId, wasAlreadyRemoved: !removedNow };
}

export interface Restoration {
	readonly listingId: string;
	readonly isOnSale: boolean;
}

export async function putBackOnSale(
	db: Database,
	stock: Env["LISTING"],
	input: { readonly adminId: string; readonly reportId: string; readonly note: string },
): Promise<Restoration> {
	const report = await findReport(db, input.reportId);
	if (!report) {
		throw new UseCaseError(UseCaseErrorCode.ReportNotFound);
	}
	if (report.status !== ReportStatus.Open) {
		throw new UseCaseError(UseCaseErrorCode.ReportAlreadyResolved);
	}
	const restored = await restoreListing(db, report.listingId);
	if (!restored) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotRemoved);
	}
	await stock.get(stock.idFromName(restored.id)).setQuantity(restored.quantity);
	await dismissOpenReportsForListing(db, { listingId: restored.id, note: input.note, resolvedBy: input.adminId });
	return { listingId: restored.id, isOnSale: restored.status === ListingStatus.Active };
}

export async function appealRemoval(
	db: Database,
	input: { readonly userId: string; readonly listingId: string; readonly note: string },
): Promise<void> {
	const seller = await findSellerByUserId(db, input.userId);
	const listing = await findListingById(db, input.listingId);
	if (!seller || !listing || listing.sellerId !== seller.id) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	if (listing.status !== ListingStatus.Removed) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotRemoved);
	}
	if ((await listRestrictionsForListings(db, [listing.id])).length === 0) {
		throw new UseCaseError(UseCaseErrorCode.NotRemovedByStaff);
	}
	const created = await insertReport(db, {
		listingId: listing.id,
		reporterId: input.userId,
		source: ReportSource.Appeal,
		reason: ReportReason.Other,
		details: input.note,
	});
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.ReportExists);
	}
}

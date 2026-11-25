import {
	type Database,
	findListingById,
	findReport,
	insertListingRestriction,
	insertReport,
	listReports,
	type Report,
	type ReportSummary,
	removeListing,
	resolveOpenReportsForListing,
	resolveReport,
} from "@auctionhouse/db";
import { ListingStatus, type ReportReason, ReportSource, ReportStatus } from "@auctionhouse/domain";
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

export async function takeDownListing(
	db: Database,
	stock: Env["LISTING"],
	input: { readonly adminId: string; readonly reportId: string; readonly statementOfReasons: string },
): Promise<void> {
	const report = await findReport(db, input.reportId);
	if (!report) {
		throw new UseCaseError(UseCaseErrorCode.ReportNotFound);
	}
	if (report.status !== ReportStatus.Open) {
		throw new UseCaseError(UseCaseErrorCode.ReportAlreadyResolved);
	}
	if (await removeListing(db, report.listingId)) {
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
}

import { listReports, listReportsForListing, type Report, type ReportSummary, withDatabase } from "@auctionhouse/db";
import type { ReportStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";

const WHOLE_QUEUE = Number.MAX_SAFE_INTEGER;

export function reportsAbout(listingId: string): Promise<Report[]> {
	return withDatabase(env.DB.connectionString, (db) => listReportsForListing(db, listingId));
}

export function staffQueueEntriesAbout(listingId: string, status: ReportStatus): Promise<ReportSummary[]> {
	return withDatabase(env.DB.connectionString, async (db) => {
		const queue = await listReports(db, status, WHOLE_QUEUE);
		return queue.filter((entry) => entry.report.listingId === listingId);
	});
}

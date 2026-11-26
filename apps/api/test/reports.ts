import { listReportsForListing, type Report, withDatabase } from "@auctionhouse/db";
import { env } from "cloudflare:test";

export function reportsAbout(listingId: string): Promise<Report[]> {
	return withDatabase(env.DB.connectionString, (db) => listReportsForListing(db, listingId));
}

import { provisionDatabase } from "@auctionhouse/db/provision";
import { TEST_DATABASE_URL } from "./test-database";

export default function prepareTestDatabase(): Promise<void> {
	return provisionDatabase(TEST_DATABASE_URL);
}

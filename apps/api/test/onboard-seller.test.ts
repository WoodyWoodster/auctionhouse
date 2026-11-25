import { type Database, findSellerByUserId, schema, withDatabase } from "@auctionhouse/db";
import { Region, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { refreshSellerPayoutStatus, startSellerOnboarding } from "../src/use-cases/onboard-seller";
import type { PaymentsGateway } from "../src/use-cases/ports";

interface FakePayments extends PaymentsGateway {
	readonly accountsCreated: string[];
	payable: boolean;
}

function fakePayments(): FakePayments {
	const accountsCreated: string[] = [];
	return {
		accountsCreated,
		payable: false,
		async createSellerAccount({ sellerId }) {
			const id = `acct_fake_${sellerId}`;
			accountsCreated.push(id);
			return id;
		},
		async createOnboardingLink({ stripeAccountId }) {
			return `https://connect.example/onboard/${stripeAccountId}`;
		},
		async canReceiveTransfers() {
			return this.payable;
		},
	};
}

async function newSeller(db: Database): Promise<string> {
	const userId = crypto.randomUUID();
	await db.insert(schema.user).values({ id: userId, name: "Test Seller", email: `${userId}@example.com` });
	await db.insert(schema.seller).values({
		userId,
		displayName: "Test Shop",
		region: Region.US,
		traderStatus: TraderStatus.Private,
	});
	return userId;
}

const urls = { returnUrl: "https://app.example/done", refreshUrl: "https://app.example/again" };

describe("seller onboarding", () => {
	it("creates one payment account per seller, however many times onboarding is started", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const userId = await newSeller(db);
			const payments = fakePayments();

			const first = await startSellerOnboarding(db, payments, { userId, email: "s@example.com", ...urls });
			const second = await startSellerOnboarding(db, payments, { userId, email: "s@example.com", ...urls });

			expect(payments.accountsCreated).toHaveLength(1);
			expect(first).toBe(second);
			expect((await findSellerByUserId(db, userId))?.stripeAccountId).toBe(payments.accountsCreated[0]);
		});
	});

	it("marks the seller payable only once the payment provider says so, and unmarks it if that changes", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const userId = await newSeller(db);
			const payments = fakePayments();

			expect(await refreshSellerPayoutStatus(db, payments, userId)).toBe(false);

			await startSellerOnboarding(db, payments, { userId, email: "s@example.com", ...urls });
			expect(await refreshSellerPayoutStatus(db, payments, userId)).toBe(false);
			expect((await findSellerByUserId(db, userId))?.transfersActive).toBe(false);

			payments.payable = true;
			expect(await refreshSellerPayoutStatus(db, payments, userId)).toBe(true);
			expect((await findSellerByUserId(db, userId))?.transfersActive).toBe(true);

			payments.payable = false;
			expect(await refreshSellerPayoutStatus(db, payments, userId)).toBe(false);
			expect((await findSellerByUserId(db, userId))?.transfersActive).toBe(false);
		});
	});

	it("refuses users who are not sellers", async () => {
		await withDatabase(env.DB.connectionString, async (db) => {
			const payments = fakePayments();
			await expect(
				startSellerOnboarding(db, payments, { userId: crypto.randomUUID(), email: "x@example.com", ...urls }),
			).rejects.toThrow("seller_required");
			expect(payments.accountsCreated).toHaveLength(0);
		});
	});
});

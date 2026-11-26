import { MAX_EMAIL_LENGTH, MAX_REPORT_DETAILS_LENGTH, MIN_STATEMENT_OF_REASONS_LENGTH } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { notifyInBackground } from "../email/notify-in-background";
import { isAdmin, requireAdmin } from "../middleware/admin";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import {
	findAccountToReview,
	liftSuspension,
	type StaffCheck,
	suspendAccount,
	viewAccountsToReview,
} from "../use-cases/account-suspension";
import { notifyAccountSuspended, notifySuspensionLifted } from "../use-cases/moderation-notifications";
import { notifyUnshippedOrderRefunded } from "../use-cases/notifications";

const MAX_USER_ID_LENGTH = 64;
const accountParam = z.object({ userId: z.string().min(1).max(MAX_USER_ID_LENGTH) });
const findBody = z.object({ email: z.string().trim().min(1).max(MAX_EMAIL_LENGTH) });
const suspendBody = z.object({
	statementOfReasons: z.string().trim().min(MIN_STATEMENT_OF_REASONS_LENGTH).max(MAX_REPORT_DETAILS_LENGTH),
});
const liftBody = z.object({ note: z.string().trim().min(1).max(MAX_REPORT_DETAILS_LENGTH) });

function staffCheck(env: Env): StaffCheck {
	return (userId) => isAdmin(env, userId);
}

export const suspensionRoutes = new Hono<AppEnv>()
	.get("/admin/accounts-to-review", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ accounts: await viewAccountsToReview(c.var.db, new Date(), staffCheck(c.env)) }),
	)
	.post("/admin/accounts/find", primaryDatabase, requireUser, requireAdmin, zValidator("json", findBody), async (c) =>
		c.json({
			account: await findAccountToReview(c.var.db, c.req.valid("json").email, new Date(), staffCheck(c.env)),
		}),
	)
	.post(
		"/admin/accounts/:userId/suspend",
		primaryDatabase,
		requireUser,
		requireAdmin,
		zValidator("param", accountParam),
		zValidator("json", suspendBody),
		async (c) => {
			const { userId } = c.req.valid("param");
			const outcome = await suspendAccount(c.var.db, c.env.LISTING, createStripeGateway(createStripe(c.env)), {
				adminId: c.var.user.id,
				userId,
				statementOfReasons: c.req.valid("json").statementOfReasons,
				isStaff: staffCheck(c.env),
			});
			notifyInBackground(c, async (mailer) => {
				await notifyAccountSuspended(c.var.db, mailer, userId);
				for (const subOrderId of outcome.refundedSubOrderIds) {
					await notifyUnshippedOrderRefunded(c.var.db, mailer, subOrderId, c.env.BETTER_AUTH_URL);
				}
			});
			return c.json({
				suspended: true,
				hiddenListings: outcome.hiddenListings,
				refundedOrders: outcome.refundedSubOrderIds.length,
				refundsPending: outcome.refundsPending,
			});
		},
	)
	.post(
		"/admin/accounts/:userId/lift-suspension",
		primaryDatabase,
		requireUser,
		requireAdmin,
		zValidator("param", accountParam),
		zValidator("json", liftBody),
		async (c) => {
			const { userId } = c.req.valid("param");
			const outcome = await liftSuspension(
				c.var.db,
				{ adminId: c.var.user.id, userId, note: c.req.valid("json").note },
				new Date(),
			);
			notifyInBackground(c, (mailer) => notifySuspensionLifted(c.var.db, mailer, userId, c.env.BETTER_AUTH_URL));
			return c.json({ lifted: true, restoredListings: outcome.restoredListings });
		},
	);

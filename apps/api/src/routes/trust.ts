import { findSellerById, listHeldSubOrders, listReviewedSubOrderIds } from "@auctionhouse/db";
import {
	MAX_MESSAGE_LENGTH,
	MAX_RATING,
	MAX_REPORT_DETAILS_LENGTH,
	MAX_REVIEW_LENGTH,
	MIN_RATING,
	MIN_STATEMENT_OF_REASONS_LENGTH,
	ReportReason,
	ReportStatus,
} from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { notifyInBackground } from "../email/notify-in-background";
import { isAdmin, requireAdmin } from "../middleware/admin";
import { primaryDatabase, readDatabase } from "../middleware/database";
import { limitMessages } from "../middleware/rate-limit";
import { requireUser } from "../middleware/session";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";
import {
	countUnread,
	readConversation,
	releaseHeldMessage,
	sendMessage,
	startConversation,
	type UserNotifier,
	viewConversations,
} from "../use-cases/messaging";
import { dismissReport, putBackOnSale, reportListing, takeDownListing, viewReportQueue } from "../use-cases/reports";
import { leaveReview, viewShopReviews } from "../use-cases/reviews";
import {
	notifyListingRemoved,
	notifyListingRestored,
	notifyMessageDelivered,
	notifyMessageHeld,
} from "../use-cases/moderation-notifications";
import { viewAccountsToReview, viewFlaggedMessages } from "../use-cases/screen-message";
import { createMessageScreener } from "../moderation/jev";

const idParam = z.object({ id: z.uuid() });
const conversationBody = z.object({ listingId: z.uuid() });
const messageBody = z.object({ body: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH) });
const reviewBody = z.object({
	rating: z.number().int().min(MIN_RATING).max(MAX_RATING),
	body: z.string().trim().max(MAX_REVIEW_LENGTH).default(""),
});
const reportBody = z.object({
	reason: z.enum(ReportReason),
	details: z.string().trim().max(MAX_REPORT_DETAILS_LENGTH).default(""),
});
const dismissBody = z.object({ note: z.string().trim().min(1).max(MAX_REPORT_DETAILS_LENGTH) });
const takedownBody = z.object({
	statementOfReasons: z.string().trim().min(MIN_STATEMENT_OF_REASONS_LENGTH).max(MAX_REPORT_DETAILS_LENGTH),
});
const reportQuery = z.object({ status: z.enum(ReportStatus).default(ReportStatus.Open) });
const reviewedQuery = z.object({ subOrderId: z.union([z.uuid(), z.array(z.uuid()).max(50)]) });

function userNotifier(env: Env): UserNotifier {
	return { notify: (userId) => env.CART.get(env.CART.idFromName(userId)).notifyChanged() };
}

export const trustRoutes = new Hono<AppEnv>()
	.get("/me", primaryDatabase, requireUser, async (c) =>
		c.json({ admin: isAdmin(c.env, c.var.user.id), unreadConversations: await countUnread(c.var.db, c.var.user.id) }),
	)
	.get("/conversations", primaryDatabase, requireUser, async (c) =>
		c.json({ conversations: await viewConversations(c.var.db, c.var.user.id) }),
	)
	.post("/conversations", primaryDatabase, requireUser, zValidator("json", conversationBody), async (c) => {
		const conversation = await startConversation(c.var.db, {
			buyerId: c.var.user.id,
			listingId: c.req.valid("json").listingId,
		});
		return c.json({ conversation }, 201);
	})
	.get("/conversations/:id", primaryDatabase, requireUser, zValidator("param", idParam), async (c) =>
		c.json(await readConversation(c.var.db, { userId: c.var.user.id, conversationId: c.req.valid("param").id })),
	)
	.post(
		"/conversations/:id/messages",
		limitMessages,
		primaryDatabase,
		requireUser,
		zValidator("param", idParam),
		zValidator("json", messageBody),
		async (c) => {
			const message = await sendMessage(c.var.db, userNotifier(c.env), createMessageScreener(c.env), {
				userId: c.var.user.id,
				conversationId: c.req.valid("param").id,
				body: c.req.valid("json").body,
			});
			if (message.held) {
				notifyInBackground(c, (mailer) => notifyMessageHeld(c.var.db, mailer, message.id, c.env.BETTER_AUTH_URL));
			}
			return c.json({ message }, 201);
		},
	)
	.post(
		"/sub-orders/:id/review",
		primaryDatabase,
		requireUser,
		zValidator("param", idParam),
		zValidator("json", reviewBody),
		async (c) => {
			const review = await leaveReview(c.var.db, {
				buyerId: c.var.user.id,
				subOrderId: c.req.valid("param").id,
				...c.req.valid("json"),
			});
			return c.json({ review }, 201);
		},
	)
	.get("/reviews/mine", primaryDatabase, requireUser, zValidator("query", reviewedQuery), async (c) => {
		const { subOrderId } = c.req.valid("query");
		const ids = Array.isArray(subOrderId) ? subOrderId : [subOrderId];
		return c.json({ reviewedSubOrderIds: await listReviewedSubOrderIds(c.var.db, c.var.user.id, ids) });
	})
	.get("/shops/:id/reviews", readDatabase, zValidator("param", idParam), async (c) => {
		const seller = await findSellerById(c.var.db, c.req.valid("param").id);
		if (!seller) {
			throw new UseCaseError(UseCaseErrorCode.ShopNotFound);
		}
		return c.json(await viewShopReviews(c.var.db, seller.id));
	})
	.post(
		"/listings/:id/reports",
		limitMessages,
		primaryDatabase,
		requireUser,
		zValidator("param", idParam),
		zValidator("json", reportBody),
		async (c) => {
			await reportListing(c.var.db, {
				reporterId: c.var.user.id,
				listingId: c.req.valid("param").id,
				...c.req.valid("json"),
			});
			return c.json({ reported: true }, 201);
		},
	)
	.get("/admin/reports", primaryDatabase, requireUser, requireAdmin, zValidator("query", reportQuery), async (c) =>
		c.json({ reports: await viewReportQueue(c.var.db, c.req.valid("query").status) }),
	)
	.post(
		"/admin/reports/:id/dismiss",
		primaryDatabase,
		requireUser,
		requireAdmin,
		zValidator("param", idParam),
		zValidator("json", dismissBody),
		async (c) => {
			await dismissReport(c.var.db, {
				adminId: c.var.user.id,
				reportId: c.req.valid("param").id,
				note: c.req.valid("json").note,
			});
			return c.json({ dismissed: true });
		},
	)
	.post(
		"/admin/reports/:id/takedown",
		primaryDatabase,
		requireUser,
		requireAdmin,
		zValidator("param", idParam),
		zValidator("json", takedownBody),
		async (c) => {
			const takedown = await takeDownListing(c.var.db, c.env.LISTING, {
				adminId: c.var.user.id,
				reportId: c.req.valid("param").id,
				statementOfReasons: c.req.valid("json").statementOfReasons,
			});
			notifyInBackground(c, (mailer) => notifyListingRemoved(c.var.db, mailer, takedown, c.env.BETTER_AUTH_URL));
			return c.json({ removed: true });
		},
	)
	.post(
		"/admin/reports/:id/restore",
		primaryDatabase,
		requireUser,
		requireAdmin,
		zValidator("param", idParam),
		zValidator("json", dismissBody),
		async (c) => {
			const restoration = await putBackOnSale(c.var.db, c.env.LISTING, {
				adminId: c.var.user.id,
				reportId: c.req.valid("param").id,
				note: c.req.valid("json").note,
			});
			if (restoration.isOnSale) {
				notifyInBackground(c, (mailer) =>
					notifyListingRestored(c.var.db, mailer, restoration.listingId, c.env.BETTER_AUTH_URL),
				);
			}
			return c.json({ restored: true });
		},
	)
	.post("/admin/messages/:id/release", primaryDatabase, requireUser, requireAdmin, zValidator("param", idParam), async (c) => {
		const messageId = c.req.valid("param").id;
		await releaseHeldMessage(c.var.db, userNotifier(c.env), messageId);
		notifyInBackground(c, (mailer) => notifyMessageDelivered(c.var.db, mailer, messageId, c.env.BETTER_AUTH_URL));
		return c.json({ released: true });
	})
	.get("/admin/accounts-to-review", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ accounts: await viewAccountsToReview(c.var.db, new Date()) }),
	)
	.get("/admin/flagged-messages", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ messages: await viewFlaggedMessages(c.var.db) }),
	)
	.get("/admin/held-sub-orders", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ subOrders: await listHeldSubOrders(c.var.db) }),
	);

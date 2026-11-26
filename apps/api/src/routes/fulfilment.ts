import { listReconciliationRuns, listSellersInDebt } from "@auctionhouse/db";
import { PROBLEM_REPORT_LIMITS } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { requireAdmin } from "../middleware/admin";
import { inBackground, primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createCloudflareMailer } from "../email/cloudflare-mailer";
import { createEasyPostTracking } from "../shipping/easypost";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import {
	confirmDelivery,
	markShipped,
	refundSubOrder,
	releaseHeldPayout,
	reportProblem,
} from "../use-cases/fulfil-order";
import { createPayoutScheduler } from "../workflows/payout-scheduler";
import { notifyProblemReported, notifyShipped } from "../use-cases/notifications";
import { reviewFunnel } from "../use-cases/funnel";
import { reviewTaxExposure } from "../use-cases/tax-exposure";

const RECONCILIATION_HISTORY = 30;
const subOrderParam = z.object({ id: z.uuid() });
const problemBody = z.object({
	description: z.string().trim().min(PROBLEM_REPORT_LIMITS.min).max(PROBLEM_REPORT_LIMITS.max),
});
const shipBody = z.object({ trackingNumber: z.string().trim().min(3).max(64) });

export const fulfilmentRoutes = new Hono<AppEnv>()
	.post("/sub-orders/:id/ship", primaryDatabase, requireUser, zValidator("param", subOrderParam), zValidator("json", shipBody), async (c) => {
		const subOrderId = c.req.valid("param").id;
		await markShipped(c.var.db, createPayoutScheduler(c.env.PAYOUT_WORKFLOW), createEasyPostTracking(c.env.EASYPOST_API_KEY), {
			sellerUserId: c.var.user.id,
			subOrderId,
			trackingNumber: c.req.valid("json").trackingNumber,
		});
		const mailer = createCloudflareMailer(c.env);
		if (mailer) {
			inBackground(c, (db) => notifyShipped(db, mailer, subOrderId, c.env.BETTER_AUTH_URL));
		}
		return c.json({ shipped: true });
	})
	.post("/sub-orders/:id/confirm-delivery", primaryDatabase, requireUser, zValidator("param", subOrderParam), async (c) => {
		await confirmDelivery(c.var.db, createStripeGateway(createStripe(c.env)), createPayoutScheduler(c.env.PAYOUT_WORKFLOW), {
			buyerId: c.var.user.id,
			subOrderId: c.req.valid("param").id,
		});
		return c.json({ delivered: true });
	})
	.post(
		"/sub-orders/:id/report-problem",
		primaryDatabase,
		requireUser,
		zValidator("param", subOrderParam),
		zValidator("json", problemBody),
		async (c) => {
			const subOrderId = c.req.valid("param").id;
			await reportProblem(c.var.db, {
				buyerId: c.var.user.id,
				subOrderId,
				description: c.req.valid("json").description,
			});
			const mailer = createCloudflareMailer(c.env);
			if (mailer) {
				inBackground(c, (db) => notifyProblemReported(db, mailer, subOrderId, c.env.BETTER_AUTH_URL));
			}
			return c.json({ reported: true });
		},
	)
	.post("/admin/sub-orders/:id/release", primaryDatabase, requireUser, requireAdmin, zValidator("param", subOrderParam), async (c) => {
		await releaseHeldPayout(c.var.db, createStripeGateway(createStripe(c.env)), c.req.valid("param").id);
		return c.json({ released: true });
	})
	.post("/admin/sub-orders/:id/refund", primaryDatabase, requireUser, requireAdmin, zValidator("param", subOrderParam), async (c) => {
		await refundSubOrder(c.var.db, createStripeGateway(createStripe(c.env)), c.req.valid("param").id);
		return c.json({ refunded: true });
	})
	.get("/admin/tax-exposure", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ jurisdictions: await reviewTaxExposure(c.var.db, new Date()) }),
	)
	.get("/admin/reconciliation", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ runs: await listReconciliationRuns(c.var.db, RECONCILIATION_HISTORY) }),
	)
	.get("/admin/seller-debts", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ debts: await listSellersInDebt(c.var.db) }),
	)
	.get("/admin/funnel", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ funnel: await reviewFunnel(c.var.db, new Date()) }),
	);

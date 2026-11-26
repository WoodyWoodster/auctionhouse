import { findActiveSuspension } from "@auctionhouse/db";
import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { createAuth } from "../auth";
import type { AppEnv, SessionUser } from "../context";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";

export async function findSessionUser(c: Context<AppEnv>): Promise<SessionUser | null> {
	const session = await createAuth(c.env, c.var.db).api.getSession({ headers: c.req.raw.headers });
	return session ? { id: session.user.id, name: session.user.name, email: session.user.email } : null;
}

export async function refuseSuspended(c: Context<AppEnv>, userId: string): Promise<void> {
	if (await findActiveSuspension(c.var.db, userId)) {
		throw new UseCaseError(UseCaseErrorCode.AccountSuspended);
	}
}

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
	const user = await findSessionUser(c);
	if (!user) {
		return c.json({ error: "not_signed_in" }, 401);
	}
	await refuseSuspended(c, user.id);
	c.set("user", user);
	return next();
});

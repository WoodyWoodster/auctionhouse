import Stripe from "stripe";

export function createStripe(env: Pick<Env, "STRIPE_SECRET_KEY">): Stripe {
	return new Stripe(env.STRIPE_SECRET_KEY, {
		httpClient: Stripe.createFetchHttpClient(),
	});
}

import type Stripe from "stripe";
import type { PaymentsGateway } from "../use-cases/ports";

const SELLER_COUNTRY = "us";
const SELLER_CURRENCY = "usd";
const CAPABILITY_ACTIVE = "active";
const RECIPIENT_CONFIGURATION = "configuration.recipient";

export function createStripeGateway(stripe: Stripe): PaymentsGateway {
	return {
		async createSellerAccount({ sellerId, email, displayName }) {
			const account = await stripe.v2.core.accounts.create(
				{
					contact_email: email,
					display_name: displayName,
					dashboard: "express",
					identity: { country: SELLER_COUNTRY },
					defaults: {
						currency: SELLER_CURRENCY,
						responsibilities: { fees_collector: "application", losses_collector: "application" },
					},
					configuration: {
						recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } },
					},
					metadata: { seller_id: sellerId },
				},
				{ idempotencyKey: `seller-account:${sellerId}` },
			);
			return account.id;
		},

		async createOnboardingLink({ stripeAccountId, returnUrl, refreshUrl }) {
			const link = await stripe.v2.core.accountLinks.create({
				account: stripeAccountId,
				use_case: {
					type: "account_onboarding",
					account_onboarding: {
						return_url: returnUrl,
						refresh_url: refreshUrl,
					},
				},
			});
			return link.url;
		},

		async canReceiveTransfers(stripeAccountId) {
			const account = await stripe.v2.core.accounts.retrieve(stripeAccountId, { include: [RECIPIENT_CONFIGURATION] });
			const status = account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status;
			return status === CAPABILITY_ACTIVE;
		},
	};
}

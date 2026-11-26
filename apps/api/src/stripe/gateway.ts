import { type ProviderTransaction, type ShippingAddress, transferReversalSource } from "@auctionhouse/domain";
import Stripe from "stripe";
import type { PaymentsGateway, ProviderRefund, ProviderReversal } from "../use-cases/ports";

const CAPABILITY_ACTIVE = "active";
const RECIPIENT_CONFIGURATION = "configuration.recipient";
const CHECKOUT_INTEGRATION_IDENTIFIER = "auctionhouse_checkout_qzkvhwtp";
const PAYMENT_STATUS_PAID = "paid";
const LATEST_CHARGE = "payment_intent.latest_charge";
const MILLISECONDS_PER_SECOND = 1000;
const BALANCE_PAGE_SIZE = 100;
const REFUND_PAGE_SIZE = 100;
const REFUND_SUCCEEDED = "succeeded";
const REVERSAL_PAGE_SIZE = 100;
const BALANCE_INSUFFICIENT = "balance_insufficient";
const TRANSFER_REVERSAL_TRANSACTION = "transfer_refund";

type SellerCountry = NonNullable<NonNullable<Stripe.V2.Core.AccountCreateParams["identity"]>["country"]>;
type ShipToCountry = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;
type CollectedShipping = Stripe.Checkout.Session.CollectedInformation.ShippingDetails;

function readShippingAddress(details: CollectedShipping | null): ShippingAddress | null {
	const address = details?.address;
	if (!details || !address?.line1 || !address.city || !address.postal_code || !address.country) {
		return null;
	}
	return {
		name: details.name,
		line1: address.line1,
		line2: address.line2,
		city: address.city,
		state: address.state,
		postalCode: address.postal_code,
		country: address.country,
	};
}

function refusedForBalance(error: unknown): boolean {
	return error instanceof Stripe.errors.StripeError && error.code === BALANCE_INSUFFICIENT;
}

async function listReversals(stripe: Stripe, transferId: string): Promise<ProviderReversal[]> {
	const reversals: ProviderReversal[] = [];
	for await (const reversal of stripe.transfers.listReversals(transferId, { limit: REVERSAL_PAGE_SIZE })) {
		reversals.push({ id: reversal.id, amountMinorUnits: reversal.amount });
	}
	return reversals;
}

export function createStripeGateway(stripe: Stripe): PaymentsGateway {
	return {
		async createSellerAccount({ sellerId, email, displayName, country, currency }) {
			const account = await stripe.v2.core.accounts.create(
				{
					contact_email: email,
					display_name: displayName,
					dashboard: "express",
					identity: { country: country.toLowerCase() as SellerCountry },
					defaults: {
						currency,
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

		async createCheckout({ orderId, attempt, currency, lines, shipToCountries, expiresAt, successUrl, cancelUrl }) {
			const session = await stripe.checkout.sessions.create(
				{
					mode: "payment",
					client_reference_id: orderId,
					integration_identifier: CHECKOUT_INTEGRATION_IDENTIFIER,
					allowed_payment_method_types: ["card"],
					shipping_address_collection: {
						allowed_countries: shipToCountries.map((country) => country as ShipToCountry),
					},
					expires_at: Math.floor(expiresAt.getTime() / MILLISECONDS_PER_SECOND),
					success_url: successUrl,
					cancel_url: cancelUrl,
					line_items: lines.map((line) => ({
						quantity: line.quantity,
						price_data: {
							currency,
							unit_amount: line.unitAmountMinorUnits,
							product_data: { name: line.name },
						},
					})),
					payment_intent_data: { transfer_group: orderId },
					metadata: { order_id: orderId },
				},
				{ idempotencyKey: `checkout:${orderId}:${attempt}` },
			);
			if (!session.url) {
				throw new Error("checkout session has no url");
			}
			return { id: session.id, url: session.url };
		},

		async getCheckout(sessionId) {
			const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: [LATEST_CHARGE] });
			const intent = typeof session.payment_intent === "object" ? session.payment_intent : null;
			const charge = intent?.latest_charge ?? null;
			return {
				orderId: session.client_reference_id,
				paid: session.payment_status === PAYMENT_STATUS_PAID,
				amountTotalMinorUnits: session.amount_total ?? 0,
				paymentIntentId: intent?.id ?? null,
				chargeId: typeof charge === "string" ? charge : (charge?.id ?? null),
				shippingAddress: readShippingAddress(session.collected_information?.shipping_details ?? null),
			};
		},

		async expireCheckout(sessionId) {
			await stripe.checkout.sessions.expire(sessionId);
		},

		async refund({ chargeId, amountMinorUnits, idempotencyKey }) {
			const refund = await stripe.refunds.create({ charge: chargeId, amount: amountMinorUnits }, { idempotencyKey });
			return refund.id;
		},

		async listRefunds(chargeId) {
			const refunds: ProviderRefund[] = [];
			for await (const refund of stripe.refunds.list({ charge: chargeId, limit: REFUND_PAGE_SIZE })) {
				if (refund.status === REFUND_SUCCEEDED) {
					refunds.push({ id: refund.id, amountMinorUnits: refund.amount });
				}
			}
			return refunds;
		},

		async findTransfer({ orderId, stripeAccountId }) {
			const transfers = await stripe.transfers.list({ transfer_group: orderId, destination: stripeAccountId, limit: 1 });
			return transfers.data[0]?.id ?? null;
		},

		async transfer({ stripeAccountId, amountMinorUnits, currency, orderId, chargeId, idempotencyKey }) {
			const transfer = await stripe.transfers.create(
				{
					amount: amountMinorUnits,
					currency,
					destination: stripeAccountId,
					transfer_group: orderId,
					source_transaction: chargeId,
				},
				{ idempotencyKey },
			);
			return transfer.id;
		},

		async reverseTransfer({ transferId, amountMinorUnits, idempotencyKey }) {
			try {
				const reversal = await stripe.transfers.createReversal(
					transferId,
					{ amount: amountMinorUnits },
					{ idempotencyKey },
				);
				return [{ id: reversal.id, amountMinorUnits: reversal.amount }];
			} catch (error) {
				const reversals = await listReversals(stripe, transferId);
				const reversedMinorUnits = reversals.reduce((sum, reversal) => sum + reversal.amountMinorUnits, 0);
				if (reversedMinorUnits >= amountMinorUnits || refusedForBalance(error)) {
					return reversals;
				}
				throw error;
			}
		},

		async findOrderIdForCharge(chargeId) {
			const charge = await stripe.charges.retrieve(chargeId);
			return charge.transfer_group;
		},

		async listBalanceTransactions({ from, to }) {
			const transactions: ProviderTransaction[] = [];
			const created = {
				gte: Math.floor(from.getTime() / MILLISECONDS_PER_SECOND),
				lt: Math.floor(to.getTime() / MILLISECONDS_PER_SECOND),
			};
			for await (const transaction of stripe.balanceTransactions.list({ created, limit: BALANCE_PAGE_SIZE })) {
				const { source } = transaction;
				const sourceId = typeof source === "string" ? source : (source?.id ?? null);
				const reversesTransfer = transaction.type === TRANSFER_REVERSAL_TRANSACTION && sourceId !== null;
				transactions.push({
					id: transaction.id,
					sourceId: reversesTransfer ? transferReversalSource(sourceId) : sourceId,
					amountMinorUnits: transaction.amount,
					feeMinorUnits: transaction.fee,
				});
			}
			return transactions;
		},
	};
}

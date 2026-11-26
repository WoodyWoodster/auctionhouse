import type {
	Currency,
	DeliverySource,
	MessageConcern,
	ProviderTransaction,
	ShippingAddress,
} from "@auctionhouse/domain";

export interface SellerAccountRequest {
	readonly sellerId: string;
	readonly email: string;
	readonly displayName: string;
	readonly country: string;
	readonly currency: Currency;
}

export interface OnboardingLinkRequest {
	readonly stripeAccountId: string;
	readonly returnUrl: string;
	readonly refreshUrl: string;
}

export interface CheckoutLine {
	readonly name: string;
	readonly unitAmountMinorUnits: number;
	readonly quantity: number;
}

export interface CheckoutRequest {
	readonly orderId: string;
	readonly attempt: number;
	readonly currency: Currency;
	readonly lines: readonly CheckoutLine[];
	readonly shipToCountries: readonly string[];
	readonly expiresAt: Date;
	readonly successUrl: string;
	readonly cancelUrl: string;
}

export interface CheckoutSession {
	readonly id: string;
	readonly url: string;
}

export interface CheckoutResult {
	readonly orderId: string | null;
	readonly paid: boolean;
	readonly amountTotalMinorUnits: number;
	readonly paymentIntentId: string | null;
	readonly chargeId: string | null;
	readonly shippingAddress: ShippingAddress | null;
}

export interface RefundRequest {
	readonly chargeId: string;
	readonly amountMinorUnits: number;
	readonly idempotencyKey: string;
}

export interface TransferRequest {
	readonly stripeAccountId: string;
	readonly amountMinorUnits: number;
	readonly currency: Currency;
	readonly orderId: string;
	readonly chargeId: string;
	readonly idempotencyKey: string;
}

export interface TransferReversalRequest {
	readonly transferId: string;
	readonly amountMinorUnits: number;
	readonly idempotencyKey: string;
}

export interface ProviderRefund {
	readonly id: string;
	readonly amountMinorUnits: number;
}

export interface ProviderReversal {
	readonly id: string;
	readonly amountMinorUnits: number;
}

export interface PaymentsGateway {
	createSellerAccount(request: SellerAccountRequest): Promise<string>;
	createOnboardingLink(request: OnboardingLinkRequest): Promise<string>;
	canReceiveTransfers(stripeAccountId: string): Promise<boolean>;
	createCheckout(request: CheckoutRequest): Promise<CheckoutSession>;
	getCheckout(sessionId: string): Promise<CheckoutResult>;
	expireCheckout(sessionId: string): Promise<void>;
	refund(request: RefundRequest): Promise<string>;
	listRefunds(chargeId: string): Promise<ProviderRefund[]>;
	findTransfer(request: { readonly orderId: string; readonly stripeAccountId: string }): Promise<string | null>;
	transfer(request: TransferRequest): Promise<string>;
	reverseTransfer(request: TransferReversalRequest): Promise<ProviderReversal[]>;
	listBalanceTransactions(window: { readonly from: Date; readonly to: Date }): Promise<ProviderTransaction[]>;
	findOrderIdForCharge(chargeId: string): Promise<string | null>;
}

export interface PayoutScheduler {
	start(subOrderId: string): Promise<void>;
	notifyDelivered(subOrderId: string, source: DeliverySource): Promise<void>;
}

export interface CarrierTracking {
	track(trackingNumber: string): Promise<string | null>;
}

export interface CarrierDelivery {
	readonly trackerId: string;
	readonly deliveredAt: Date | null;
	readonly postalCode: string | null;
}

export interface TextReview {
	readonly flagged: boolean;
	readonly categories: readonly string[];
}

export interface MessageVerdict {
	readonly concerns: readonly MessageConcern[];
	readonly hold: boolean;
}

export interface MessageScreener {
	screen(text: string): Promise<MessageVerdict>;
}

export interface TextModerator {
	review(text: string): Promise<TextReview>;
}

export interface EmailMessage {
	readonly to: string;
	readonly subject: string;
	readonly text: string;
}

export interface Mailer {
	send(message: EmailMessage): Promise<void>;
}

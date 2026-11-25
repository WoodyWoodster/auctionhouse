export interface SellerAccountRequest {
	readonly sellerId: string;
	readonly email: string;
	readonly displayName: string;
}

export interface OnboardingLinkRequest {
	readonly stripeAccountId: string;
	readonly returnUrl: string;
	readonly refreshUrl: string;
}

export interface PaymentsGateway {
	createSellerAccount(request: SellerAccountRequest): Promise<string>;
	createOnboardingLink(request: OnboardingLinkRequest): Promise<string>;
	canReceiveTransfers(stripeAccountId: string): Promise<boolean>;
}

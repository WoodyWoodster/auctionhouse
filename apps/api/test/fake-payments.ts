import type { ProviderTransaction, ShippingAddress } from "@auctionhouse/domain";
import type {
	CheckoutRequest,
	CheckoutResult,
	PaymentsGateway,
	ProviderRefund,
	RefundRequest,
	TransferRequest,
	TransferReversalRequest,
} from "../src/use-cases/ports";

export const FAKE_SHIPPING_ADDRESS: ShippingAddress = {
	name: "Test Buyer",
	line1: "1 Market Street",
	line2: null,
	city: "Olympia",
	state: "WA",
	postalCode: "98501",
	country: "US",
};

export interface FakePayments extends PaymentsGateway {
	readonly accountsCreated: string[];
	readonly checkouts: CheckoutRequest[];
	readonly refunds: RefundRequest[];
	readonly expired: string[];
	readonly transfers: TransferRequest[];
	readonly reversals: TransferReversalRequest[];
	payable: boolean;
	failNextCheckout: boolean;
	failNextRefund: boolean;
	failNextTransfer: boolean;
	loseNextTransferResponse: boolean;
	balanceTransactions: ProviderTransaction[];
	dashboardRefunds: ProviderRefund[];
	pay(sessionId: string, override?: Partial<CheckoutResult>): void;
}

export function fakePayments(): FakePayments {
	const accountsCreated: string[] = [];
	const checkouts: CheckoutRequest[] = [];
	const refunds: RefundRequest[] = [];
	const expired: string[] = [];
	const transfers: TransferRequest[] = [];
	const reversals: TransferReversalRequest[] = [];
	const results = new Map<string, CheckoutResult>();

	return {
		accountsCreated,
		checkouts,
		refunds,
		expired,
		transfers,
		reversals,
		payable: false,
		failNextCheckout: false,
		failNextRefund: false,
		failNextTransfer: false,
		loseNextTransferResponse: false,
		balanceTransactions: [],
		dashboardRefunds: [],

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
		async createCheckout(request) {
			if (this.failNextCheckout) {
				this.failNextCheckout = false;
				throw new Error("payment provider unavailable");
			}
			checkouts.push(request);
			const id = `cs_fake_${request.orderId}_${request.attempt}`;
			const total = request.lines.reduce((sum, line) => sum + line.unitAmountMinorUnits * line.quantity, 0);
			results.set(id, {
				orderId: request.orderId,
				paid: false,
				amountTotalMinorUnits: total,
				paymentIntentId: null,
				chargeId: null,
				shippingAddress: null,
			});
			return { id, url: `https://pay.example/${id}` };
		},
		async getCheckout(sessionId) {
			const result = results.get(sessionId);
			if (!result) {
				throw new Error(`unknown checkout ${sessionId}`);
			}
			return result;
		},
		async expireCheckout(sessionId) {
			if (results.get(sessionId)?.paid) {
				throw new Error("checkout already completed");
			}
			expired.push(sessionId);
		},
		async refund(request) {
			if (this.failNextRefund) {
				this.failNextRefund = false;
				throw new Error("payment provider unavailable");
			}
			if (!refunds.some((made) => made.idempotencyKey === request.idempotencyKey)) {
				refunds.push(request);
			}
			return `re_fake_${request.idempotencyKey}`;
		},
		async listRefunds(chargeId) {
			const madeByApp = refunds
				.filter((made) => made.chargeId === chargeId)
				.map((made) => ({ id: `re_fake_${made.idempotencyKey}`, amountMinorUnits: made.amountMinorUnits }));
			return [...madeByApp, ...this.dashboardRefunds];
		},
		async findTransfer({ orderId, stripeAccountId }) {
			const made = transfers.find(
				(transfer) => transfer.orderId === orderId && transfer.stripeAccountId === stripeAccountId,
			);
			return made ? `tr_fake_${made.idempotencyKey}` : null;
		},
		async transfer(request) {
			if (this.failNextTransfer) {
				this.failNextTransfer = false;
				throw new Error("payment provider unavailable");
			}
			if (!transfers.some((made) => made.idempotencyKey === request.idempotencyKey)) {
				transfers.push(request);
			}
			if (this.loseNextTransferResponse) {
				this.loseNextTransferResponse = false;
				throw new Error("connection lost after the transfer was made");
			}
			return `tr_fake_${request.idempotencyKey}`;
		},
		async reverseTransfer(request) {
			if (!reversals.some((made) => made.idempotencyKey === request.idempotencyKey)) {
				reversals.push(request);
			}
			return `trr_fake_${request.idempotencyKey}`;
		},
		async findOrderIdForCharge(chargeId) {
			return [...results.values()].find((result) => result.chargeId === chargeId)?.orderId ?? null;
		},
		async listBalanceTransactions() {
			return this.balanceTransactions;
		},
		pay(sessionId, override = {}) {
			const result = results.get(sessionId);
			if (!result) {
				throw new Error(`unknown checkout ${sessionId}`);
			}
			results.set(sessionId, {
				...result,
				paid: true,
				paymentIntentId: `pi_fake_${result.orderId}`,
				chargeId: `ch_fake_${result.orderId}`,
				shippingAddress: FAKE_SHIPPING_ADDRESS,
				...override,
			});
		},
	};
}

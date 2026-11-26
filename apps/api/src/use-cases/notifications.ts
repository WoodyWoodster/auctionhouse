import { type Database, findOrderContacts, findSubOrderContext, type OrderContacts } from "@auctionhouse/db";
import { PROBLEM_WINDOW_DAYS, SubOrderStatus } from "@auctionhouse/domain";
import type { EmailMessage, Mailer } from "./ports";

const MINOR_UNITS_PER_UNIT = 100;
const NOTIFIED_STATUSES: readonly SubOrderStatus[] = [SubOrderStatus.Paid];

function money(minorUnits: number, currency: string): string {
	return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(
		minorUnits / MINOR_UNITS_PER_UNIT,
	);
}

function itemList(part: OrderContacts["parts"][number]): string {
	return part.lines.map((line) => `- ${line.titleSnapshot}`).join("\n");
}

export function link(baseUrl: string, path: string): string {
	return new URL(path, baseUrl).toString();
}

export async function deliver(mailer: Mailer, messages: readonly EmailMessage[]): Promise<void> {
	for (const message of messages) {
		try {
			await mailer.send(message);
		} catch (error) {
			console.error(JSON.stringify({ message: "email_not_sent", subject: message.subject, error: String(error) }));
		}
	}
}

export function orderPaidEmails(contacts: OrderContacts, baseUrl: string): EmailMessage[] {
	const { order, buyer } = contacts;
	const parts = contacts.parts.filter((part) => NOTIFIED_STATUSES.includes(part.subOrder.status));
	if (parts.length === 0) {
		return [];
	}
	const total = parts.reduce((sum, part) => sum + part.subOrder.itemsMinorUnits + part.subOrder.shippingMinorUnits, 0);
	const summary = parts.map((part) => `From ${part.sellerName}:\n${itemList(part)}`).join("\n\n");
	return [
		{
			to: buyer.email,
			subject: "Your Krimsy order is confirmed",
			text: [
				`Hi ${buyer.name},`,
				`Thanks for your order. You paid ${money(total, order.currency)}.`,
				summary,
				"Each seller ships their items separately. We will email you when something is on its way.",
				`View your order: ${link(baseUrl, `/orders/${order.id}`)}`,
			].join("\n\n"),
		},
		...parts.map((part) => ({
			to: part.sellerEmail,
			subject: "You made a sale on Krimsy",
			text: [
				`Hi ${part.sellerName},`,
				`${buyer.name} bought:\n${itemList(part)}`,
				`You will receive ${money(part.subOrder.sellerTransferMinorUnits, order.currency)} after delivery.`,
				`See the delivery address and mark it as shipped: ${link(baseUrl, "/sell/orders")}`,
			].join("\n\n"),
		})),
	];
}

export async function notifyOrderPaid(db: Database, mailer: Mailer, orderId: string, baseUrl: string): Promise<void> {
	const contacts = await findOrderContacts(db, orderId);
	if (contacts) {
		await deliver(mailer, orderPaidEmails(contacts, baseUrl));
	}
}

export async function notifyShipped(db: Database, mailer: Mailer, subOrderId: string, baseUrl: string): Promise<void> {
	const context = await findSubOrderContext(db, subOrderId);
	const contacts = context ? await findOrderContacts(db, context.order.id) : undefined;
	const part = contacts?.parts.find((candidate) => candidate.subOrder.id === subOrderId);
	if (!contacts || !part) {
		return;
	}
	await deliver(mailer, [
		{
			to: contacts.buyer.email,
			subject: `${part.sellerName} shipped your order`,
			text: [
				`Hi ${contacts.buyer.name},`,
				`${part.sellerName} has shipped:\n${itemList(part)}`,
				part.subOrder.trackingNumber ? `Tracking number: ${part.subOrder.trackingNumber}` : "",
				`When it arrives, confirm delivery so the seller is paid, or report a problem within ${PROBLEM_WINDOW_DAYS} days of delivery: ${link(baseUrl, `/orders/${contacts.order.id}`)}`,
			]
				.filter((paragraph) => paragraph !== "")
				.join("\n\n"),
		},
	]);
}

export async function notifyProblemReported(
	db: Database,
	mailer: Mailer,
	subOrderId: string,
	baseUrl: string,
): Promise<void> {
	const context = await findSubOrderContext(db, subOrderId);
	const contacts = context ? await findOrderContacts(db, context.order.id) : undefined;
	const part = contacts?.parts.find((candidate) => candidate.subOrder.id === subOrderId);
	if (!contacts || !part) {
		return;
	}
	await deliver(mailer, [
		{
			to: part.sellerEmail,
			subject: "A buyer reported a problem with an order",
			text: [
				`Hi ${part.sellerName},`,
				`${contacts.buyer.name} reported a problem with:\n${itemList(part)}`,
				part.subOrder.problemDescription ? `They wrote: "${part.subOrder.problemDescription}"` : "",
				"Your payout for this order is on hold while Krimsy staff review it.",
				`See the sale: ${link(baseUrl, "/sell/orders")}`,
			]
				.filter((paragraph) => paragraph !== "")
				.join("\n\n"),
		},
	]);
}

export async function notifyUnshippedOrderRefunded(
	db: Database,
	mailer: Mailer,
	subOrderId: string,
	baseUrl: string,
): Promise<void> {
	const context = await findSubOrderContext(db, subOrderId);
	const contacts = context ? await findOrderContacts(db, context.order.id) : undefined;
	const part = contacts?.parts.find((candidate) => candidate.subOrder.id === subOrderId);
	if (!contacts || !part || part.subOrder.status !== SubOrderStatus.Refunded) {
		return;
	}
	const refunded = part.subOrder.itemsMinorUnits + part.subOrder.shippingMinorUnits;
	await deliver(mailer, [
		{
			to: contacts.buyer.email,
			subject: `Your order from ${part.sellerName} was refunded`,
			text: [
				`Hi ${contacts.buyer.name},`,
				`${part.sellerName} can no longer send this part of your order, so we cancelled it:\n${itemList(part)}`,
				`We refunded ${money(refunded, contacts.order.currency)} to the payment method you used. Your bank decides how soon it shows on your statement.`,
				"You do not need to do anything. Anything else in the same order is not affected.",
				`View your order: ${link(baseUrl, `/orders/${contacts.order.id}`)}`,
			].join("\n\n"),
		},
	]);
}

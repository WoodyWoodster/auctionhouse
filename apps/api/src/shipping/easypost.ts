import type { CarrierTracking } from "../use-cases/ports";

const TRACKERS_URL = "https://api.easypost.com/v2/trackers";
const SIGNATURE_PREFIX = "hmac-sha256-hex=";
const SECRET_NORMALIZATION = "NFKD";
const HMAC_ALGORITHM = { name: "HMAC", hash: "SHA-256" } as const;

export const EASYPOST_SIGNATURE_HEADER = "x-hmac-signature";
export const EasyPostEvent = { TrackerUpdated: "tracker.updated" } as const;
export const EasyPostTrackerStatus = { Delivered: "delivered" } as const;

export interface EasyPostTrackerEvent {
	readonly description: string;
	readonly trackerId: string | null;
	readonly status: string | null;
	readonly deliveredAt: Date | null;
	readonly deliveryPostalCode: string | null;
}

const IN_PROGRESS_STATUSES: readonly string[] = ["unknown", "pre_transit", "in_transit", "out_for_delivery"];

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function text(value: unknown): string | null {
	return typeof value === "string" ? value : null;
}

export function createEasyPostTracking(apiKey: string): CarrierTracking | null {
	if (apiKey === "") {
		return null;
	}
	return {
		async track(trackingNumber) {
			const response = await fetch(TRACKERS_URL, {
				method: "POST",
				headers: { authorization: `Basic ${btoa(`${apiKey}:`)}`, "content-type": "application/json" },
				body: JSON.stringify({ tracker: { tracking_code: trackingNumber } }),
			});
			if (!response.ok) {
				return null;
			}
			const body: unknown = await response.json();
			if (!isRecord(body) || !IN_PROGRESS_STATUSES.includes(text(body.status) ?? "")) {
				return null;
			}
			return text(body.id);
		},
	};
}

function toHex(bytes: ArrayBuffer): string {
	return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
	const encoder = new TextEncoder();
	const left = encoder.encode(a);
	const right = encoder.encode(b);
	return left.byteLength === right.byteLength && crypto.subtle.timingSafeEqual(left, right);
}

export async function readEasyPostEvent(
	payload: string,
	signature: string | undefined,
	secret: string,
): Promise<EasyPostTrackerEvent | null> {
	if (secret === "" || signature === undefined) {
		return null;
	}
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(secret.normalize(SECRET_NORMALIZATION)),
		HMAC_ALGORITHM,
		false,
		["sign"],
	);
	const expected = `${SIGNATURE_PREFIX}${toHex(await crypto.subtle.sign(HMAC_ALGORITHM.name, key, encoder.encode(payload)))}`;
	if (!sameText(signature, expected)) {
		return null;
	}
	const body: unknown = JSON.parse(payload);
	if (!isRecord(body)) {
		return null;
	}
	const result = isRecord(body.result) ? body.result : {};
	const details = Array.isArray(result.tracking_details) ? result.tracking_details.filter(isRecord) : [];
	const delivery = details.findLast((detail) => detail.status === EasyPostTrackerStatus.Delivered);
	const location = isRecord(delivery?.tracking_location) ? delivery.tracking_location : {};
	const deliveredAt = new Date(text(delivery?.datetime) ?? "");
	return {
		description: text(body.description) ?? "",
		trackerId: text(result.id),
		status: text(result.status),
		deliveredAt: Number.isNaN(deliveredAt.getTime()) ? null : deliveredAt,
		deliveryPostalCode: text(location.zip),
	};
}

const SIGNATURE_PREFIX = "hmac-sha256-hex=";

export async function signEasyPostPayload(payload: string, secret: string): Promise<string> {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
	return SIGNATURE_PREFIX + [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

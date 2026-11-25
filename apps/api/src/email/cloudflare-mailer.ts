import type { Mailer } from "../use-cases/ports";

const SENDER = { email: "orders@krimsy.com", name: "Krimsy" } as const;
const PARAGRAPH_BREAK = "\n\n";

function escapeHtml(text: string): string {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function textToHtml(text: string): string {
	return text
		.split(PARAGRAPH_BREAK)
		.map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`)
		.join("");
}

export function createCloudflareMailer(env: Partial<Pick<Env, "EMAIL">>): Mailer | null {
	const binding = env.EMAIL;
	if (!binding) {
		return null;
	}
	return {
		async send({ to, subject, text }) {
			await binding.send({ from: SENDER, to, subject, text, html: textToHtml(text) });
		},
	};
}

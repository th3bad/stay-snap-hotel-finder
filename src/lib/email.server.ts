// Sends through the Gmail account connected in Lovable (Connectors → Gmail).
const GATEWAY = "https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send";

const base64 = (value: string) => Buffer.from(value, "utf8").toString("base64");

export function buildMessage(to: string, subject: string, html: string) {
  if (/[\r\n,;<>]/.test(to)) throw new Error("Invalid recipient");
  return [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${base64(subject)}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64(html).replace(/(.{76})/g, "$1\r\n"),
  ].join("\r\n");
}

/** Returns null once Gmail accepts the message, otherwise a reason that is safe to show staff. */
export async function sendEmail(to: string, subject: string, html: string): Promise<string | null> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!lovableKey || !gmailKey) {
    const missing = [!lovableKey && "LOVABLE_API_KEY", !gmailKey && "GOOGLE_MAIL_API_KEY"]
      .filter(Boolean)
      .join(", ");
    console.error("Email not sent, missing", missing);
    return `The Gmail connection is not linked to this project (missing ${missing})`;
  }
  try {
    const response = await fetch(GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": gmailKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        raw: Buffer.from(buildMessage(to, subject, html), "utf8").toString("base64url"),
      }),
    });
    if (response.ok) return null;
    const detail = (await response.text()).slice(0, 300);
    console.error("Email not sent", response.status, detail);
    return `Gmail refused the message (${response.status}): ${detail}`;
  } catch (error) {
    console.error("Email not sent", error);
    return `Could not reach Gmail: ${error instanceof Error ? error.message : "unknown error"}`;
  }
}

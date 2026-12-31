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

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!lovableKey || !gmailKey) {
    console.error("Email not sent: the Gmail connector is not linked to this project");
    return false;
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
    if (!response.ok) console.error("Email not sent", response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error("Email not sent", error);
    return false;
  }
}

import { emailProblem, type EmailProblem } from "./email-check";

type Dns = { Status: number; Answer?: { type: number; data: string }[] };
const MX = 15;
const A = 1;

async function lookup(domain: string, type: "MX" | "A"): Promise<Dns> {
  const response = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`,
    { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(3000) },
  );
  if (!response.ok) throw new Error("DNS lookup failed");
  return (await response.json()) as Dns;
}

/** Whether the domain can receive mail. A failed lookup never blocks a real guest. */
export async function checkEmailAddress(email: string): Promise<EmailProblem | null> {
  const known = emailProblem(email);
  if (known) return known;
  const domain = email.split("@")[1] ?? "";
  try {
    const mx = await lookup(domain, "MX");
    if (mx.Status === 3) return { reason: "domain" };
    if (mx.Status !== 0) return null;
    const records = mx.Answer?.filter((a) => a.type === MX) ?? [];
    // "0 ." is how a domain states that it accepts no mail.
    if (records.length) return records.every((r) => r.data === "0 .") ? { reason: "domain" } : null;
    const address = await lookup(domain, "A");
    return address.Status === 0 && !address.Answer?.some((a) => a.type === A)
      ? { reason: "domain" }
      : null;
  } catch {
    return null;
  }
}

/** Catches mistyped and throwaway addresses. It cannot prove that a mailbox exists. */
const typos: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
};

const disposable = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "temp-mail.org",
  "tempmail.com",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "getnada.com",
  "maildrop.cc",
]);

export type EmailProblem =
  { reason: "typo"; suggestion: string } | { reason: "disposable" | "domain" };

export function emailProblem(email: string): EmailProblem | null {
  const [name, domain = ""] = email.trim().toLowerCase().split("@");
  if (typos[domain]) return { reason: "typo", suggestion: `${name}@${typos[domain]}` };
  return disposable.has(domain) ? { reason: "disposable" } : null;
}

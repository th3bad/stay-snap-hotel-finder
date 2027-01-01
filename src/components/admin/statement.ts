import { nightsOf, statement, vatRate, type Payment } from "@/lib/accounting";
import { localDate, reference } from "@/lib/admin-insights";
import type { AdminData, BookingRequest } from "@/lib/website-content";
import { roomName } from "./booking-actions";

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Opens a printable account statement. It is deliberately not a numbered tax invoice. */
export function openStatement(data: AdminData, b: BookingRequest) {
  const s = statement(b, data.payments);
  const row = (label: string, value: number, strong = false) =>
    `<tr${strong ? ' style="font-weight:700"' : ""}><td>${escape(label)}</td><td>${value.toFixed(3)}</td></tr>`;
  const payments = data.payments
    .filter((p: Payment) => p.bookingId === b.id && !p.voided)
    .sort((a, c) => a.paidOn.localeCompare(c.paidOn))
    .map((p) => row(`${p.amount < 0 ? "Refund" : "Payment"} ${p.paidOn}, ${p.method}`, p.amount))
    .join("");
  const html = `<!doctype html><meta charset="utf-8"><title>Statement ${reference(b.id)}</title>
<style>body{font:14px/1.5 sans-serif;max-width:640px;margin:32px auto;padding:0 16px;color:#102a30}
table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #d5e0e1}
td+td{text-align:right}h1{margin-bottom:0}</style>
<h1>Nahrawess Resort, Hammamet</h1>
<p>Account statement ${reference(b.id)}, ${localDate()}</p>
<p><strong>${escape(b.guestName)}</strong><br>${escape(b.email)} ${escape(b.phone)}<br>
${b.arrival} to ${b.departure} (${nightsOf(b)} nights), ${escape(roomName(data, b.roomPreference))}</p>
<table><tr><td></td><td>TND</td></tr>
${row("Accommodation, VAT included", s.accommodation)}
${row(`of which VAT ${Math.round(vatRate * 100)}%`, s.vat)}
${row("Tourist tax", s.tax)}
${row("Invoice stamp", s.fee)}
${row("Total", s.total, true)}
${payments}
${row("Balance due", s.balance, true)}
</table><p>This statement is for information. It is not a tax invoice.</p>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const tab = window.open(url, "_blank");
  tab?.addEventListener("load", () => tab.print());
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

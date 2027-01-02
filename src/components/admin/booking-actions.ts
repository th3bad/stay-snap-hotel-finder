import { bookingEmail } from "@/lib/booking-email";
import { displayStatus, guestNames, hasEmail, reference, toCsv } from "@/lib/admin-insights";
import type { AdminData, BookingRequest } from "@/lib/website-content";

export function roomName(data: AdminData, id: string) {
  return data.rooms.find((room) => room.id === id)?.name[0] ?? (id || "No room preference");
}

/** Opens the guest's voucher in a new tab, ready to print or save as PDF. */
export function openVoucher(data: AdminData, b: BookingRequest) {
  const language = b.language === "fr" || b.language === "ar" ? b.language : "en";
  const index = { en: 0, fr: 1, ar: 2 }[language];
  const { html } = bookingEmail(
    {
      reference: reference(b.id),
      language,
      guestName: b.guestName,
      otherAdults: b.otherAdults ?? [],
      arrival: b.arrival,
      departure: b.departure,
      adults: b.adults,
      childAges: b.childAges,
      roomName:
        data.rooms.find((room) => room.id === b.roomPreference)?.name[index] ?? b.roomPreference,
      board: b.boardPreference,
      email: b.email,
      phone: b.phone,
      eurRate: b.displayCurrency === "EUR" ? data.effectiveEurRate : null,
    },
    { confirmed: true, totalTnd: b.confirmedTotal ?? null },
  );
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const tab = window.open(url, "_blank");
  tab?.addEventListener("load", () => tab.print());
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function downloadBookings(data: AdminData, bookings: BookingRequest[]) {
  const csv = toCsv([
    [
      "Reference",
      "Received",
      "Status",
      "Guest",
      "Other adults",
      "Email",
      "Phone",
      "Arrival",
      "Departure",
      "Adults",
      "Child ages",
      "Room",
      "Board",
      "Confirmed total TND",
      "Staff notes",
    ],
    ...bookings.map((b) => [
      reference(b.id),
      b.createdAt.slice(0, 10),
      displayStatus(b),
      b.guestName,
      (b.otherAdults ?? []).join(", "),
      hasEmail(b.email) ? b.email : "",
      b.phone,
      b.arrival,
      b.departure,
      b.adults,
      b.childAges.join(" "),
      roomName(data, b.roomPreference),
      b.boardPreference,
      b.confirmedTotal ?? "",
      b.adminNotes,
    ]),
  ]);
  // The byte-order mark makes Excel read French and Arabic correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: "nahrawess-bookings.csv",
  });
  link.click();
  URL.revokeObjectURL(url);
}

/** A one-page list for the front desk. */
export function printList(
  data: AdminData,
  title: string,
  kind: "arrival" | "departure",
  bookings: BookingRequest[],
) {
  const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const rows = bookings
    .map(
      (b) =>
        `<tr>${[
          b[kind],
          guestNames(b).join(", "),
          reference(b.id),
          roomName(data, b.roomPreference),
          b.boardPreference,
          `${b.adults} + ${b.childAges.length}`,
          b.phone,
          b.adminNotes,
        ]
          .map((cell) => `<td>${escape(cell)}</td>`)
          .join("")}</tr>`,
    )
    .join("");
  const html = `<!doctype html><meta charset="utf-8"><title>${title}</title>
<style>body{font:12px sans-serif;margin:24px}table{width:100%;border-collapse:collapse}
td,th{border:1px solid #bbb;padding:5px;text-align:left}</style>
<h1>Nahrawess: ${title}</h1><table><tr><th>Date</th><th>Guest</th><th>Reference</th><th>Room</th>
<th>Board</th><th>Adults + children</th><th>Phone</th><th>Notes</th></tr>${rows}</table>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const tab = window.open(url, "_blank");
  tab?.addEventListener("load", () => tab.print());
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

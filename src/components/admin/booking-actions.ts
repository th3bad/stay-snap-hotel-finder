import { bookingEmail } from "@/lib/booking-email";
import { reference, toCsv } from "@/lib/admin-insights";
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
      arrival: b.arrival,
      departure: b.departure,
      adults: b.adults,
      childAges: b.childAges,
      roomName:
        data.rooms.find((room) => room.id === b.roomPreference)?.name[index] ?? b.roomPreference,
      board: b.boardPreference,
      email: b.email,
      phone: b.phone,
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
      b.confirmed && b.status !== "closed" ? "confirmed" : b.status,
      b.guestName,
      b.email,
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

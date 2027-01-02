/** Read-only calculations behind the staff dashboard. */
import type { AdminData, BookingRequest } from "./website-content";

export const reference = (id: string, prefix = "NR") => `${prefix}-${id.slice(0, 8).toUpperCase()}`;

export function displayStatus(booking: BookingRequest) {
  // The database calls a cancelled booking "closed".
  if (booking.status === "closed") return "cancelled";
  return booking.confirmed ? "confirmed" : "pending";
}

/** Local calendar date, as the front desk sees it. */
export function localDate(now = new Date(), addDays = 0) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + addDays);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
}

export function upcomingArrivals(bookings: BookingRequest[], from: string, to = "9999-12-31") {
  return bookings
    .filter((b) => displayStatus(b) === "confirmed" && b.arrival >= from && b.arrival <= to)
    .sort((a, b) => a.arrival.localeCompare(b.arrival));
}

export function upcomingDepartures(bookings: BookingRequest[], from: string, to = "9999-12-31") {
  return bookings
    .filter((b) => displayStatus(b) === "confirmed" && b.departure >= from && b.departure <= to)
    .sort((a, b) => a.departure.localeCompare(b.departure));
}

export function attentionItems(data: AdminData, today: string, inNinetyDays: string) {
  const items: string[] = [];
  const overdue = data.bookingRequests.filter(
    (b) => displayStatus(b) === "pending" && b.arrival < today,
  ).length;
  if (overdue) items.push(`${overdue} unanswered booking request(s) have a past arrival date.`);
  const lastNight = data.seasons
    .filter((s) => s.active)
    .map((s) => s.to)
    .sort()
    .at(-1);
  if (!lastNight || lastNight < today) items.push("No current rates are published.");
  else if (lastNight < inNinetyDays)
    items.push(`Published rates end on ${lastNight}. Add the next season under Rates.`);
  const noPhotos = data.rooms.filter((r) => r.active && r.photos.length === 0);
  if (noPhotos.length)
    items.push(`Rooms without photos: ${noPhotos.map((r) => r.name[0]).join(", ")}.`);
  if (data.effectiveEurRate === null)
    items.push("No EUR exchange rate is available, so guests see TND only.");
  return items;
}

/** CSV for Excel. Cells that a spreadsheet would run as a formula are prefixed with a quote. */
export function toCsv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          let text = String(value);
          if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
          return `"${text.replaceAll('"', '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
}

export function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length === 8) digits = `216${digits}`; // Tunisian number without country code
  return digits.length >= 10 ? `https://wa.me/${digits}` : null;
}

/** Confirmed bookings sleeping in the hotel on the night of `date`. */
export function inHouse(bookings: BookingRequest[], date: string) {
  return bookings.filter(
    (b) => displayStatus(b) === "confirmed" && b.arrival <= date && b.departure > date,
  );
}

/** Share of rooms sold that night, or null until staff enter their room counts. */
export function occupancy(data: AdminData, date: string) {
  const capacity = Object.values(data.settings.inventory).reduce((sum, count) => sum + count, 0);
  return capacity ? Math.round((inHouse(data.bookingRequests, date).length / capacity) * 100) : null;
}

/** Bookings added by staff without an address carry a placeholder that can never receive mail. */
export const hasEmail = (email: string) => !email.endsWith("@nahrawess.invalid");

export const guestNames = (b: BookingRequest) => [b.guestName, ...(b.otherAdults ?? [])];

export const addDays = (day: string, count: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

const nightsBetweenDays = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/** Confirmed accommodation figures for the stays that arrive in `month` (YYYY-MM). */
export function monthReport(data: AdminData, month: string) {
  const stays = data.bookingRequests.filter(
    (b) => displayStatus(b) === "confirmed" && b.arrival.startsWith(month),
  );
  const revenue = stays.reduce((sum, b) => sum + (b.confirmedTotal ?? 0), 0);
  const roomNights = stays.reduce((sum, b) => sum + nightsBetweenDays(b.arrival, b.departure), 0);
  const [year, number] = month.split("-").map(Number);
  const days = new Date(year!, number!, 0).getDate();
  const capacity =
    Object.values(data.settings.inventory).reduce((sum, count) => sum + count, 0) * days;
  return {
    bookings: stays.length,
    revenue,
    roomNights,
    adr: roomNights ? revenue / roomNights : null,
    revPar: capacity ? revenue / capacity : null,
    occupancy: capacity ? Math.round((roomNights / capacity) * 100) : null,
  };
}

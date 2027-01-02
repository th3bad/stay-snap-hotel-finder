/** Figures for the accounting screen. All amounts are TND, rounded to millimes. */
import type { BookingRequest } from "./website-content";

export const paymentMethods = ["cash", "card", "bank transfer", "cheque"] as const;
export type Payment = {
  id: string;
  bookingId: string;
  createdAt: string;
  paidOn: string;
  amount: number;
  method: string;
  note: string;
  voided: boolean;
};

export const vatRate = 0.07; // Included in the hotel's published rates.
export const invoiceFee = 1;
export const touristTax = { resident: 3, foreign: 12, maxNights: 10 } as const;

export const money = (value: number) => Math.round((value + Number.EPSILON) * 1000) / 1000;

export const nightsOf = (b: { arrival: string; departure: string }) =>
  Math.round((Date.parse(b.departure) - Date.parse(b.arrival)) / 86400000);

export function vatSplit(totalWithVat: number) {
  const net = money(totalWithVat / (1 + vatRate));
  return { net, vat: money(totalWithVat - net) };
}

export function paidFor(payments: Payment[], bookingId: string) {
  return money(
    payments
      .filter((p) => p.bookingId === bookingId && !p.voided)
      .reduce((sum, p) => sum + p.amount, 0),
  );
}

// The hotel's memo applies the tax above age 12; Tunisian and Maghreb guests pay the lower rate.
const maghreb =
  /tunis|alg[eé]ri|libye|libya|maroc|morocco|mauritani|تونس|الجزائر|ليبيا|المغرب|موريتانيا/i;

export function touristTaxFor(
  b: Pick<BookingRequest, "arrival" | "departure" | "adults" | "childAges" | "country">,
) {
  const resident = maghreb.test(b.country);
  const persons = b.adults + b.childAges.filter((age) => age > 12).length;
  const nights = Math.min(nightsOf(b), touristTax.maxNights);
  return {
    resident,
    amount: persons * nights * (resident ? touristTax.resident : touristTax.foreign),
  };
}

export function statement(b: BookingRequest, payments: Payment[]) {
  // A cancelled booking is not billed, so anything already received is due back.
  const cancelled = b.status === "closed";
  const accommodation = cancelled ? 0 : (b.confirmedTotal ?? 0);
  const tax = cancelled ? 0 : touristTaxFor(b).amount;
  const fee = cancelled ? 0 : invoiceFee;
  const total = money(accommodation + tax + fee);
  const paid = paidFor(payments, b.id);
  return {
    accommodation,
    ...vatSplit(accommodation),
    tax,
    fee,
    total,
    paid,
    balance: money(total - paid),
  };
}

/** Totals for a set of confirmed bookings, plus money received by method. */
export function summarise(bookings: BookingRequest[], payments: Payment[]) {
  const lines = bookings.map((b) => statement(b, payments));
  const sum = (key: "accommodation" | "net" | "vat" | "tax" | "fee" | "total" | "paid") =>
    money(lines.reduce((total, line) => total + line[key], 0));
  const ids = new Set(bookings.map((b) => b.id));
  const byMethod = paymentMethods.map((method) => ({
    method,
    amount: money(
      payments
        .filter((p) => !p.voided && p.method === method && ids.has(p.bookingId))
        .reduce((total, p) => total + p.amount, 0),
    ),
  }));
  // Overpayments are not netted off against what other guests still owe.
  const outstanding = money(lines.reduce((total, line) => total + Math.max(line.balance, 0), 0));
  return {
    accommodation: sum("accommodation"),
    net: sum("net"),
    vat: sum("vat"),
    tax: sum("tax"),
    fee: sum("fee"),
    total: sum("total"),
    paid: sum("paid"),
    outstanding,
    byMethod,
  };
}

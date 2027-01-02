import { describe, expect, it } from "vitest";
import { bookingSchema } from "@/lib/booking-schema";
import { emailProblem } from "@/lib/email-check";
import { statement, summarise, touristTaxFor, type Payment } from "@/lib/accounting";
import { stayEstimate, type Season } from "@/lib/seasonal-pricing";
import { bestOffer, stoppedBy, type Offer } from "@/lib/settings";
import type { BookingRequest } from "@/lib/website-content";

const season: Season = {
  id: "s",
  from: "2027-01-01",
  to: "2027-01-31",
  dp: 108,
  ais: 138,
  single: 70,
  sea: 20,
  family: 70,
  junior: 100,
  minimum: 1,
};
const offer = (patch: Partial<Offer> = {}): Offer => ({
  id: "o",
  name: { en: "Winter", fr: "Hiver", ar: "شتاء" },
  percent: 10,
  stayFrom: "2027-01-01",
  stayTo: "2027-01-31",
  bookFrom: "",
  bookTo: "",
  rooms: [],
  boards: [],
  minNights: 1,
  active: true,
  ...patch,
});
const price = (room: string, adults: number, offers: Offer[], to = "2027-01-11") => {
  const result = stayEstimate(
    "2027-01-10",
    to,
    adults,
    0,
    room,
    "DP",
    [season],
    offers,
    "2027-01-01",
  );
  return result && "total" in result ? result.total : null;
};

describe("special offers", () => {
  it("takes the percentage off the demi-double and the single price", () => {
    expect(price("garden", 2, [offer()])).toBe(194.4);
    expect(price("single-garden", 1, [offer()])).toBe(160.2);
  });
  it("leaves the sea view supplement at full price", () => {
    expect(price("sea", 2, [offer()])).toBe(234.4);
  });
  it("discounts only the nights inside the offer", () => {
    expect(price("garden", 2, [offer({ stayTo: "2027-01-10" })], "2027-01-12")).toBe(410.4);
  });
  it("uses the highest offer without adding them up", () => {
    expect(price("garden", 2, [offer(), offer({ id: "b", percent: 25 })])).toBe(162);
  });
  it("respects booking window, minimum nights and pause", () => {
    const stay = {
      night: "2027-01-10",
      room: "garden",
      board: "DP" as const,
      nights: 2,
      bookedOn: "2027-01-05",
    };
    expect(bestOffer([offer({ bookTo: "2027-01-04" })], stay)).toBeUndefined();
    expect(bestOffer([offer({ minNights: 3 })], stay)).toBeUndefined();
    expect(bestOffer([offer({ active: false })], stay)).toBeUndefined();
    expect(bestOffer([offer({ bookFrom: "2027-01-05" })], stay)).toBeDefined();
  });
});

describe("stop sales", () => {
  const sales = [{ id: "a", from: "2027-01-10", to: "2027-01-12", rooms: ["sea"], note: "" }];
  it("closes any stay that sleeps on a closed night", () => {
    expect(stoppedBy(sales, "sea", "2027-01-08", "2027-01-11")).toBeDefined();
    expect(stoppedBy(sales, "sea", "2027-01-12", "2027-01-14")).toBeDefined();
  });
  it("allows departure on the first closed day and arrival after the last night", () => {
    expect(stoppedBy(sales, "sea", "2027-01-08", "2027-01-10")).toBeUndefined();
    expect(stoppedBy(sales, "sea", "2027-01-13", "2027-01-15")).toBeUndefined();
  });
  it("closes only the ticked rooms, or all when none is ticked", () => {
    expect(stoppedBy(sales, "garden", "2027-01-10", "2027-01-11")).toBeUndefined();
    expect(
      stoppedBy([{ ...sales[0]!, rooms: [] }], "garden", "2027-01-10", "2027-01-11"),
    ).toBeDefined();
  });
});

describe("accounting", () => {
  const booking = {
    id: "b",
    arrival: "2027-01-10",
    departure: "2027-01-13",
    adults: 2,
    childAges: [13, 12],
    country: "France",
    confirmedTotal: 642,
  } as BookingRequest;
  const payment = (amount: number, voided = false): Payment => ({
    id: String(amount),
    bookingId: "b",
    createdAt: "",
    paidOn: "2027-01-10",
    amount,
    method: "cash",
    note: "",
    voided,
  });
  it("charges tourist tax above age 12, capped at ten nights", () => {
    expect(touristTaxFor(booking).amount).toBe(108);
    expect(touristTaxFor({ ...booking, country: "Tunisie" }).amount).toBe(27);
    expect(touristTaxFor({ ...booking, departure: "2027-01-30" }).amount).toBe(360);
  });
  it("splits VAT out of the price and tracks the balance", () => {
    const s = statement(booking, [payment(200), payment(-50), payment(999, true)]);
    expect([s.net, s.vat, s.total, s.paid, s.balance]).toEqual([600, 42, 751, 150, 601]);
  });
  it("does not let one overpayment hide another guest's debt", () => {
    const other = { ...booking, id: "c" };
    const totals = summarise([booking, other], [payment(1000)]);
    expect(totals.outstanding).toBe(751);
    expect(totals.byMethod[0]).toEqual({ method: "cash", amount: 1000 });
  });
});

describe("booking contact details", () => {
  const request = {
    id: "a42cebe9-dbf5-4f36-ae62-7887bc6f1b76",
    arrival: "2099-01-10",
    departure: "2099-01-12",
    adults: 2,
    child_ages: [],
    room_preference: "garden",
    board_preference: "DP",
    extras: "",
    promo_code: "",
    guest_name: "Test",
    email: "test@example.com",
    phone: "20 123 456",
    country: "TN",
    language: "en",
    display_currency: "TND",
    other_adults: ["Second Guest"],
    consent: true,
  };
  it("stores the country by name and the phone with its dialling code", () => {
    expect(bookingSchema.parse(request)).toMatchObject({
      country: "Tunisia",
      phone: "+216 20 123 456",
    });
  });
  it("requires a country and a phone number that fits it", () => {
    expect(bookingSchema.safeParse({ ...request, country: "" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...request, country: "FR" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...request, phone: "123" }).success).toBe(false);
  });
  it("requires a name for every adult", () => {
    expect(bookingSchema.safeParse({ ...request, other_adults: [] }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...request, adults: 1, other_adults: [] }).success).toBe(true);
  });
  it("spots mistyped and throwaway email addresses", () => {
    expect(emailProblem("a@gmial.com")).toEqual({ reason: "typo", suggestion: "a@gmail.com" });
    expect(emailProblem("a@yopmail.com")).toEqual({ reason: "disposable" });
    expect(emailProblem("a@gmail.com")).toBeNull();
  });
});

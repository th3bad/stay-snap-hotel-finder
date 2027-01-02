import { describe, expect, it } from "vitest";
import { bookingEmail, type EmailBooking } from "@/lib/booking-email";
import { bookingSchema } from "@/lib/booking-schema";
import { buildMessage } from "@/lib/email.server";

const booking: EmailBooking = {
  reference: "NR-TEST1234",
  language: "en",
  guestName: "<b>Sam</b>",
  arrival: "2027-01-10",
  departure: "2027-01-13",
  adults: 2,
  childAges: [],
  roomName: "Garden room",
  board: "DP",
  email: "sam@example.com",
  phone: "+216 20 000 000",
};

describe("guest emails", () => {
  it("says a new request is pending and carries no voucher", () => {
    const { subject, html } = bookingEmail(booking, { confirmed: false, totalTnd: null });
    expect(subject).toContain("NR-TEST1234");
    expect(html).toContain("pending confirmation");
    expect(html).not.toContain("Booking voucher");
    expect(html).not.toContain("<b>Sam</b>");
  });
  it("adds the voucher and agreed total on confirmation", () => {
    const { html } = bookingEmail(booking, { confirmed: true, totalTnd: 648 });
    expect(html).toContain("Booking voucher");
    expect(html).toContain("648.000 TND");
  });
  it("writes Arabic right to left", () => {
    const { html } = bookingEmail(
      { ...booking, language: "ar" },
      { confirmed: false, totalTnd: null },
    );
    expect(html).toContain('dir="rtl"');
  });
  it("refuses recipients that could add headers", () => {
    expect(() => buildMessage("a@b.com\r\nBcc: x@y.com", "s", "h")).toThrow();
  });
  it("requires a phone number", () => {
    const request = {
      id: "a42cebe9-dbf5-4f36-ae62-7887bc6f1b76",
      arrival: "2099-01-01",
      departure: "2099-01-03",
      adults: 2,
      other_adults: ["Alex"],
      child_ages: [],
      room_preference: "garden",
      board_preference: "DP",
      extras: "",
      promo_code: "",
      guest_name: "Sam",
      email: "sam@example.com",
      country: "TN",
      language: "en",
      display_currency: "TND",
      consent: true,
    };
    expect(bookingSchema.safeParse({ ...request, phone: "" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...request, phone: "+216 20 000 000" }).success).toBe(true);
  });
});

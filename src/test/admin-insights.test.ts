import { describe, expect, it } from "vitest";
import {
  displayStatus,
  localDate,
  toCsv,
  upcomingArrivals,
  whatsappLink,
} from "@/lib/admin-insights";
import type { BookingRequest } from "@/lib/website-content";

const booking = (patch: Partial<BookingRequest>) =>
  ({ status: "reviewed", confirmed: true, arrival: "2027-01-10", ...patch }) as BookingRequest;

describe("dashboard insights", () => {
  it("lists only confirmed, open arrivals in date order", () => {
    const list = upcomingArrivals(
      [
        booking({ arrival: "2027-02-01" }),
        booking({ arrival: "2027-01-05" }),
        booking({ confirmed: false }),
        booking({ status: "closed" }),
        booking({ arrival: "2026-01-01" }),
      ],
      "2027-01-01",
    );
    expect(list.map((b) => b.arrival)).toEqual(["2027-01-05", "2027-02-01"]);
  });
  it("shows a closed booking as cancelled even if it was confirmed", () => {
    expect(displayStatus(booking({ status: "closed" }))).toBe("cancelled");
  });
  it("adds days across a year boundary", () => {
    expect(localDate(new Date(2026, 11, 31), 1)).toBe("2027-01-01");
  });
  it("stops guest text running as a spreadsheet formula", () => {
    expect(toCsv([['=HYPERLINK("x")', "a,b"]])).toBe('"\'=HYPERLINK(""x"")","a,b"');
  });
  it("adds the Tunisian code to local numbers", () => {
    expect(whatsappLink("20 000 000")).toBe("https://wa.me/21620000000");
    expect(whatsappLink("123")).toBeNull();
  });
});

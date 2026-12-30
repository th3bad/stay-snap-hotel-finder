import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { requestStatuses } from "@/lib/request-status";

describe("request statuses", () => {
  it("match the database constraints staff updates are saved against", () => {
    const sql = readFileSync(
      "drizzle/migrations/0000_hotel_booking_and_contact_requests.sql",
      "utf8",
    );
    const constraints = [...sql.matchAll(/CHECK \(status IN \(([^)]*)\)\)/g)];
    expect(constraints).toHaveLength(2);
    for (const [, list] of constraints)
      expect(list?.split(",").map((value) => value.replaceAll("'", ""))).toEqual([
        ...requestStatuses,
      ]);
  });
});

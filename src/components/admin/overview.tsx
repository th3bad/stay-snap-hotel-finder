import { Button } from "@/components/ui/button";
import {
  attentionItems,
  displayStatus,
  inHouse,
  localDate,
  occupancy,
  reference,
} from "@/lib/admin-insights";
import type { AdminData, BookingRequest } from "@/lib/website-content";
import { AddBooking } from "./add-booking";
import { roomName } from "./booking-actions";
import { cardClass } from "./shared";

function Chart({ bookings }: { bookings: BookingRequest[] }) {
  const days = Array.from({ length: 14 }, (_, i) => localDate(new Date(), i - 13));
  const counts = days.map(
    (day) => bookings.filter((b) => localDate(new Date(b.createdAt)) === day).length,
  );
  const peak = Math.max(1, ...counts);
  const points = counts.map((count, i) => [20 + i * 43, 120 - (count / peak) * 100] as const);
  return (
    <svg
      viewBox="0 0 600 145"
      role="img"
      aria-label={`Requests received in the last 14 days: ${counts.reduce((a, b) => a + b, 0)}`}
      className="w-full text-[var(--sea-deep)]"
    >
      <line x1="10" x2="590" y1="120" y2="120" stroke="currentColor" opacity=".2" />
      <polyline
        points={points.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      {points.map(([x, y], i) => (
        <g key={days[i]}>
          <circle cx={x} cy={y} r="3.5" fill="currentColor" />
          {counts[i]! > 0 && (
            <text x={x} y={y - 8} textAnchor="middle" fontSize="11" fill="currentColor">
              {counts[i]}
            </text>
          )}
          {i % 2 === 1 && (
            <text x={x} y="138" textAnchor="middle" fontSize="10" fill="currentColor">
              {days[i]!.slice(8)}/{days[i]!.slice(5, 7)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function Overview({ data, open }: { data: AdminData; open: (tab: string) => void }) {
  const today = localDate();
  const confirmed = data.bookingRequests.filter((b) => displayStatus(b) === "confirmed");
  const arriving = confirmed.filter((b) => b.arrival === today);
  const leaving = confirmed.filter((b) => b.departure === today);
  const staying = inHouse(data.bookingRequests, today);
  const rate = occupancy(data, today);
  const waiting = data.bookingRequests
    .filter((b) => displayStatus(b) === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const enquiries = data.contactSubmissions.filter((c) => c.status === "pending").length;
  const cards = [
    ["Today’s arrivals", arriving.length, "arrivals"],
    ["Today’s departures", leaving.length, "departures"],
    rate === null
      ? (["Rooms booked tonight", staying.length, "schedule"] as const)
      : (["Occupancy tonight", `${rate}%`, "schedule"] as const),
    ["Bookings pending", waiting.length, "requests"],
  ] as const;
  const attention = attentionItems(data, today, localDate(new Date(), 90));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([label, amount, tab]) => (
          <button
            key={label}
            type="button"
            onClick={() => open(tab)}
            className="rounded-xl border border-border bg-card p-5 text-start transition-shadow hover:shadow-md"
          >
            <span className="block text-sm text-muted-foreground">{label}</span>
            <span className="mt-1 block font-display text-3xl font-semibold">{amount}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={cardClass}>
          <h2 className="text-xl">Requests received, last 14 days</h2>
          <Chart bookings={data.bookingRequests} />
        </section>
        <section className={cardClass}>
          <h2 className="text-xl">Quick actions</h2>
          <AddBooking data={data} />
          <div className="grid gap-2">
            <Button variant="outline" onClick={() => open("schedule")}>
              Open the schedule
            </Button>
            <Button variant="outline" onClick={() => open("stop-sales")}>
              Stop sales
            </Button>
            <Button variant="outline" onClick={() => open("accounting")}>
              Reports and accounts
            </Button>
          </div>
        </section>
      </div>
      {attention.length > 0 && (
        <section className={`${cardClass} border-s-4 border-s-[var(--brand-gold)]`}>
          <h2 className="text-xl">Needs attention</h2>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {attention.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      <section className={cardClass}>
        <h2 className="text-xl">Waiting longest</h2>
        {waiting.length === 0 && <p className="text-sm">No bookings are waiting for a reply.</p>}
        {waiting.slice(0, 5).map((b) => (
          <p key={b.id} className="border-b border-border pb-2 text-sm">
            <strong>{b.guestName}</strong> · {reference(b.id)}
            <br />
            {b.arrival} → {b.departure} · {roomName(data, b.roomPreference)}
          </p>
        ))}
        <Button variant="outline" onClick={() => open("requests")}>
          Open requests
        </Button>
        {enquiries > 0 && <p className="text-sm">{enquiries} enquiries are also waiting.</p>}
      </section>
    </div>
  );
}

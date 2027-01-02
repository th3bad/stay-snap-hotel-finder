import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addDays, displayStatus, guestNames, localDate, reference } from "@/lib/admin-insights";
import { stoppedBy } from "@/lib/settings";
import type { AdminData, BookingRequest } from "@/lib/website-content";
import { AddBooking } from "./add-booking";
import { openVoucher, roomName } from "./booking-actions";
import { cardClass } from "./shared";

const span = 14;

function tone(b: BookingRequest, today: string) {
  if (displayStatus(b) === "pending") return "tape-pending";
  if (b.arrival === today) return "tape-arrival";
  if (b.departure === today) return "tape-departure";
  return b.arrival < today && b.departure > today ? "tape-staying" : "tape-booked";
}

/** Puts overlapping stays on separate lines. */
function lanes(bookings: BookingRequest[]) {
  const ends: string[] = [];
  return bookings
    .sort((a, b) => a.arrival.localeCompare(b.arrival))
    .map((booking) => {
      let lane = ends.findIndex((end) => end <= booking.arrival);
      if (lane < 0) lane = ends.length;
      ends[lane] = booking.departure;
      return { booking, lane };
    });
}

export function Schedule({ data }: { data: AdminData }) {
  const today = localDate();
  const [start, setStart] = useState(addDays(today, -2));
  const [picked, setPicked] = useState<string | null>(null);
  const days = Array.from({ length: span }, (_, i) => addDays(start, i));
  const end = addDays(start, span);
  const visible = data.bookingRequests.filter(
    (b) => displayStatus(b) !== "cancelled" && b.arrival < end && b.departure >= start,
  );
  const ids = data.rooms.map((r) => r.id);
  const rows = [
    ...data.rooms.map((r) => ({ id: r.id, name: r.name[0] })),
    ...(visible.some((b) => !ids.includes(b.roomPreference))
      ? [{ id: "", name: "Other / no preference" }]
      : []),
  ];
  const selected = visible.find((b) => b.id === picked);
  const column = (day: string) =>
    Math.max(0, Math.min(span, Math.round((Date.parse(day) - Date.parse(start)) / 86400000)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeft size={16} />
          Earlier
        </Button>
        <input
          type="date"
          aria-label="Show from"
          value={start}
          onChange={(e) => e.target.value && setStart(e.target.value)}
          className="rounded-md border border-input bg-card px-3 py-1.5 text-sm"
        />
        <Button variant="outline" size="sm" onClick={() => setStart(addDays(start, 7))}>
          Later
          <ChevronRight size={16} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setStart(addDays(today, -2))}>
          Today
        </Button>
        <div className="ms-auto">
          <AddBooking data={data} />
        </div>
      </div>
      <ul className="tape-legend">
        <li className="tape-arrival">Arrives today</li>
        <li className="tape-departure">Leaves today</li>
        <li className="tape-staying">In house</li>
        <li className="tape-booked">Confirmed</li>
        <li className="tape-pending">Pending</li>
        <li className="tape-closed">Sales stopped</li>
      </ul>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <div className="tape">
          <div className="tape-row tape-head">
            <span className="tape-room">Room type</span>
            <div className="tape-days">
              {days.map((day) => (
                <span key={day} className={day === today ? "tape-today" : ""}>
                  {new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short" })}
                  <strong>{day.slice(8)}</strong>
                  {new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { month: "short" })}
                </span>
              ))}
            </div>
          </div>
          {rows.map((row) => {
            const placed = lanes(
              visible.filter((b) =>
                row.id ? b.roomPreference === row.id : !ids.includes(b.roomPreference),
              ),
            );
            const height = Math.max(1, ...placed.map((p) => p.lane + 1));
            const count = data.settings.inventory[row.id];
            return (
              <div className="tape-row" key={row.id}>
                <span className="tape-room">
                  {row.name}
                  {!!count && <small>{count} rooms</small>}
                </span>
                <div className="tape-days" style={{ gridTemplateRows: `repeat(${height}, 30px)` }}>
                  {days.map((day, i) => (
                    <i
                      key={day}
                      className={
                        stoppedBy(data.settings.stopSales, row.id, day, addDays(day, 1))
                          ? "tape-cell tape-closed"
                          : "tape-cell"
                      }
                      style={{ gridColumn: i + 1, gridRow: "1 / -1" }}
                    />
                  ))}
                  {placed.map(({ booking, lane }) => {
                    const from = column(booking.arrival);
                    // A stay leaving on the first day shown still gets a visible cell.
                    const to = Math.max(from + 1, column(booking.departure));
                    return (
                      <button
                        type="button"
                        key={booking.id}
                        className={`tape-bar ${tone(booking, today)}`}
                        style={{ gridColumn: `${from + 1} / ${to + 1}`, gridRow: lane + 1 }}
                        aria-pressed={picked === booking.id}
                        title={`${booking.guestName}, ${booking.arrival} to ${booking.departure}`}
                        onClick={() => setPicked(booking.id)}
                      >
                        {booking.guestName}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {selected && (
        <section className={`${cardClass} text-sm`}>
          <h2 className="text-xl">
            {selected.guestName} · {reference(selected.id)}
          </h2>
          <p>
            {selected.arrival} → {selected.departure} · {roomName(data, selected.roomPreference)} ·{" "}
            {selected.boardPreference}
            <br />
            {selected.adults} adults: {guestNames(selected).join(", ")}
            {selected.childAges.length > 0 && ` · children aged ${selected.childAges.join(", ")}`}
            <br />
            {displayStatus(selected)} · {selected.phone}
          </p>
          {displayStatus(selected) === "confirmed" && (
            <Button onClick={() => openVoucher(data, selected)}>Print voucher</Button>
          )}
        </section>
      )}
    </div>
  );
}

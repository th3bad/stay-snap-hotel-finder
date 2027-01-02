import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  localDate,
  reference,
  upcomingArrivals,
  upcomingDepartures,
  whatsappLink,
} from "@/lib/admin-insights";
import type { AdminData } from "@/lib/website-content";
import { downloadBookings, openVoucher, printList, roomName } from "./booking-actions";
import { cardClass, Field, inputClass } from "./shared";

const longDate = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { dateStyle: "full" });

/** The front desk's arrival or departure list. */
function Movements({ data, kind }: { data: AdminData; kind: "arrival" | "departure" }) {
  const [from, setFrom] = useState(localDate());
  const [to, setTo] = useState("");
  const list = (kind === "arrival" ? upcomingArrivals : upcomingDepartures)(
    data.bookingRequests,
    from || localDate(),
    to || undefined,
  );
  const days = [...new Set(list.map((b) => b[kind]))];
  const title = kind === "arrival" ? "Arrival list" : "Departure list";
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="From">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="To (optional)">
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Button disabled={!list.length} onClick={() => printList(data, title, kind, list)}>
          Print list
        </Button>
        <Button
          variant="outline"
          disabled={!list.length}
          onClick={() => downloadBookings(data, list)}
        >
          Export to Excel (CSV)
        </Button>
      </div>
      {list.length === 0 && (
        <p>No {kind}s in these dates. Bookings appear here once you confirm them.</p>
      )}
      {days.map((day) => (
        <section key={day} className="space-y-2">
          <h2 className="text-xl">
            {longDate(day)} · {list.filter((b) => b[kind] === day).length}
          </h2>
          {list
            .filter((b) => b[kind] === day)
            .map((b) => {
              const whatsapp = whatsappLink(b.phone);
              return (
                <article key={b.id} className={`${cardClass} text-sm`}>
                  <p>
                    <strong>{b.guestName}</strong> · {reference(b.id)} ·{" "}
                    {kind === "arrival" ? `until ${b.departure}` : `arrived ${b.arrival}`}
                    <br />
                    {roomName(data, b.roomPreference)} · {b.boardPreference} · {b.adults} adults,{" "}
                    {b.childAges.length} children
                  </p>
                  {!!b.otherAdults?.length && <p>With: {b.otherAdults.join(", ")}</p>}
                  {b.adminNotes && <p>Note: {b.adminNotes}</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => openVoucher(data, b)}>
                      Print voucher
                    </Button>
                    {whatsapp && (
                      <Button asChild size="sm" variant="outline">
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
        </section>
      ))}
    </div>
  );
}

export const Arrivals = ({ data }: { data: AdminData }) => <Movements data={data} kind="arrival" />;
export const Departures = ({ data }: { data: AdminData }) => (
  <Movements data={data} kind="departure" />
);

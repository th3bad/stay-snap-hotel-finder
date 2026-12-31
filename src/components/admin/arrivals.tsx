import { Button } from "@/components/ui/button";
import { localDate, reference, upcomingArrivals, whatsappLink } from "@/lib/admin-insights";
import type { AdminData } from "@/lib/website-content";
import { cardClass } from "./shared";
import { downloadBookings, openVoucher, roomName } from "./booking-actions";

export function Arrivals({ data }: { data: AdminData }) {
  const arrivals = upcomingArrivals(data.bookingRequests, localDate());
  const days = [...new Set(arrivals.map((b) => b.arrival))];
  if (arrivals.length === 0)
    return <p>No upcoming arrivals. Bookings appear here once you confirm them.</p>;
  return (
    <div className="space-y-5">
      <Button variant="outline" onClick={() => downloadBookings(data, arrivals)}>
        Export arrivals
      </Button>
      {days.map((day) => (
        <section key={day} className="space-y-2">
          <h2 className="text-xl">
            {new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { dateStyle: "full" })}
          </h2>
          {arrivals
            .filter((b) => b.arrival === day)
            .map((b) => {
              const whatsapp = whatsappLink(b.phone);
              return (
                <article key={b.id} className={`${cardClass} text-sm`}>
                  <p>
                    <strong>{b.guestName}</strong> · {reference(b.id)} · until {b.departure}
                    <br />
                    {roomName(data, b.roomPreference)} · {b.boardPreference} · {b.adults} adults,{" "}
                    {b.childAges.length} children
                  </p>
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

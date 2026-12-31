import { Button } from "@/components/ui/button";
import {
  attentionItems,
  displayStatus,
  localDate,
  reference,
  upcomingArrivals,
} from "@/lib/admin-insights";
import type { AdminData } from "@/lib/website-content";
import { cardClass } from "./shared";
import { roomName } from "./booking-actions";

export function Overview({ data, open }: { data: AdminData; open: (tab: string) => void }) {
  const today = localDate();
  const waiting = data.bookingRequests
    .filter((b) => displayStatus(b) === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const enquiries = data.contactSubmissions.filter((c) => c.status === "pending").length;
  const soon = upcomingArrivals(data.bookingRequests, today, localDate(new Date(), 14));
  const value = upcomingArrivals(data.bookingRequests, today).reduce(
    (sum, b) => sum + (b.confirmedTotal ?? 0),
    0,
  );
  const cards = [
    ["Bookings waiting", waiting.length, "bg-[var(--accent)]", "requests"],
    ["Enquiries waiting", enquiries, "bg-[var(--secondary)]", "requests"],
    ["Arrivals in 14 days", soon.length, "bg-card", "arrivals"],
    ["Upcoming confirmed (TND)", value.toFixed(3), "bg-card", "arrivals"],
  ] as const;
  const attention = attentionItems(data, today, localDate(new Date(), 90));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([label, amount, tone, tab]) => (
          <button
            key={label}
            type="button"
            onClick={() => open(tab)}
            className={`rounded-xl border border-border p-5 text-start transition-shadow hover:shadow-md ${tone}`}
          >
            <span className="block text-sm text-muted-foreground">{label}</span>
            <span className="mt-1 block font-display text-3xl font-semibold">{amount}</span>
          </button>
        ))}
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
      <div className="grid gap-4 lg:grid-cols-2">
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
        </section>
        <section className={cardClass}>
          <h2 className="text-xl">Next arrivals</h2>
          {soon.length === 0 && <p className="text-sm">No confirmed arrivals in 14 days.</p>}
          {soon.slice(0, 5).map((b) => (
            <p key={b.id} className="border-b border-border pb-2 text-sm">
              <strong>{b.arrival}</strong> · {b.guestName} · {b.adults + b.childAges.length} guests
              <br />
              {roomName(data, b.roomPreference)}
            </p>
          ))}
          <Button variant="outline" onClick={() => open("arrivals")}>
            Open arrivals
          </Button>
        </section>
      </div>
    </div>
  );
}

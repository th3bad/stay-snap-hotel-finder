import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { confirmBooking, saveRequestStatus } from "@/lib/admin.functions";
import { requestStatuses } from "@/lib/request-status";
import type { AdminData } from "@/lib/website-content";
import { cardClass, Field, formValues, inputClass, useSave } from "./shared";

type Item = { id: string; status: string; adminNotes: string };

function Review({ kind, item }: { kind: "booking" | "contact"; item: Item }) {
  const send = useServerFn(saveRequestStatus);
  const { busy, save } = useSave();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        const form = formValues(event);
        const status = requestStatuses.find((value) => value === form.text("status")) ?? "pending";
        void save(() =>
          send({ data: { kind, id: item.id, status, adminNotes: form.text("notes") } }),
        );
      }}
    >
      <Field label="Status">
        <select name="status" defaultValue={item.status} className={inputClass}>
          {requestStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </Field>
      <div className="min-w-60 flex-1">
        <Field label="Staff notes">
          <textarea
            name="notes"
            rows={2}
            maxLength={5000}
            defaultValue={item.adminNotes}
            className={inputClass}
          />
        </Field>
      </div>
      <Button type="submit" disabled={busy}>
        Save
      </Button>
    </form>
  );
}

function Confirm({ id, confirmed }: { id: string; confirmed: boolean }) {
  const send = useServerFn(confirmBooking);
  const { busy, save } = useSave();
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-lg bg-muted p-3"
      onSubmit={(event) => {
        const form = formValues(event);
        if (!window.confirm("Email the confirmation and voucher to the guest now?")) return;
        void save(
          () => send({ data: { id, totalTnd: form.number("total"), note: form.text("message") } }),
          "Confirmation and voucher sent",
        );
      }}
    >
      <Field label="Final accommodation total (TND)">
        <input
          name="total"
          type="number"
          min="0.001"
          step="0.001"
          required
          className={inputClass}
        />
      </Field>
      <div className="min-w-60 flex-1">
        <Field label="Message to guest (optional)">
          <input name="message" maxLength={1000} className={inputClass} />
        </Field>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? "Sending…" : confirmed ? "Resend voucher" : "Confirm booking"}
      </Button>
    </form>
  );
}

const tones: Record<string, string> = {
  confirmed: "bg-[#d8f2e3] text-[#10663a]",
  pending: "bg-[var(--accent)] text-[var(--gold)]",
  reviewed: "bg-[var(--secondary)] text-[var(--sea-deep)]",
  closed: "bg-muted text-muted-foreground",
};

function Status({ value }: { value: string }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${tones[value] ?? ""}`}
    >
      {value}
    </span>
  );
}

const received = (value: string) => new Date(value).toLocaleString("en-GB");

export function Requests({ data }: { data: AdminData }) {
  const [status, setStatus] = useState("all");
  const keep = (item: Item) => status === "all" || item.status === status;
  const bookings = data.bookingRequests.filter(keep);
  const enquiries = data.contactSubmissions.filter(keep);
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Guests are emailed when they send a booking request and when you confirm it. Staff get no
        email alert. Showing up to the 200 most recent of each.
      </p>
      <Field label="Show">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={`${inputClass} max-w-48`}
        >
          {["all", ...requestStatuses].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </Field>
      <h2 className="text-2xl">Booking requests ({bookings.length})</h2>
      {bookings.map((b) => (
        <article key={b.id} className={cardClass}>
          <Status value={b.confirmed ? "confirmed" : b.status} />
          <h3 className="text-xl">
            {b.guestName} · NR-{b.id.slice(0, 8).toUpperCase()}
          </h3>
          <p className="text-sm">
            {b.arrival} → {b.departure} · {b.adults} adults
            {b.childAges.length > 0 && ` · children aged ${b.childAges.join(", ")}`} ·{" "}
            {b.roomPreference || "no room preference"} · {b.boardPreference}
          </p>
          <p className="text-sm">
            <a className="underline" href={`mailto:${b.email}`}>
              {b.email}
            </a>{" "}
            {[b.phone, b.country, b.language.toUpperCase(), b.displayCurrency]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {b.extras && <p className="text-sm whitespace-pre-wrap">{b.extras}</p>}
          {b.promoCode && <p className="text-sm">Promotion code: {b.promoCode}</p>}
          <p className="text-xs text-muted-foreground">Received {received(b.createdAt)}</p>
          <Confirm id={b.id} confirmed={Boolean(b.confirmed)} />
          <Review kind="booking" item={b} />
        </article>
      ))}
      <h2 className="text-2xl">Enquiries ({enquiries.length})</h2>
      {enquiries.map((c) => (
        <article key={c.id} className={cardClass}>
          <Status value={c.status} />
          <h3 className="text-xl">
            {c.guestName} · {c.kind}
          </h3>
          <a className="text-sm underline" href={`mailto:${c.email}`}>
            {c.email}
          </a>
          <p className="text-sm whitespace-pre-wrap">{c.message}</p>
          <p className="text-xs text-muted-foreground">Received {received(c.createdAt)}</p>
          <Review kind="contact" item={c} />
        </article>
      ))}
    </div>
  );
}

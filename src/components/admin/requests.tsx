import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { confirmBooking, saveRequestStatus } from "@/lib/admin.functions";
import { requestStatuses } from "@/lib/request-status";
import { stayEstimate, type Board } from "@/lib/seasonal-pricing";
import type { AdminData, BookingRequest } from "@/lib/website-content";
import { displayStatus, guestNames, hasEmail, reference, whatsappLink } from "@/lib/admin-insights";
import { downloadBookings, openVoucher, roomName } from "./booking-actions";
import { cardClass, Field, formValues, inputClass, useSave } from "./shared";

type Item = { id: string; status: string; adminNotes: string };

function Review({ item }: { item: Item }) {
  const kind = "contact" as const;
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

/** The published price for the stay, with any offer that ran when the guest sent the request. */
function websiteEstimate(data: AdminData, b: BookingRequest) {
  const result = stayEstimate(
    b.arrival,
    b.departure,
    b.adults,
    b.childAges.length,
    b.roomPreference,
    b.boardPreference as Board,
    data.seasons.filter((s) => s.active),
    data.settings.offers,
    b.createdAt.slice(0, 10),
  );
  return result && "total" in result && result.total !== undefined
    ? { total: result.total, offer: result.offer, discount: result.discount ?? 0 }
    : null;
}

/** Staff notes, and cancelling or restoring a booking. */
function Manage({ booking }: { booking: BookingRequest }) {
  const send = useServerFn(saveRequestStatus);
  const { busy, save } = useSave();
  const cancelled = booking.status === "closed";
  const store = (status: "pending" | "reviewed" | "closed", adminNotes: string, done: string) =>
    save(() => send({ data: { kind: "booking", id: booking.id, status, adminNotes } }), done);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        const form = formValues(event);
        const status = requestStatuses.find((value) => value === booking.status) ?? "pending";
        void store(status, form.text("notes"), "Notes saved");
      }}
    >
      <div className="min-w-60 flex-1">
        <Field label="Staff notes">
          <textarea
            name="notes"
            rows={2}
            maxLength={5000}
            defaultValue={booking.adminNotes}
            className={inputClass}
          />
        </Field>
      </div>
      <Button type="submit" variant="outline" disabled={busy}>
        Save notes
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={busy}
        onClick={() => {
          if (cancelled) void store("pending", booking.adminNotes, "Booking restored");
          else if (window.confirm("Cancel this booking? The guest is not emailed."))
            void store("closed", booking.adminNotes, "Booking cancelled");
        }}
      >
        {cancelled ? "Restore booking" : "Cancel booking"}
      </Button>
    </form>
  );
}

function Confirm({ data, booking }: { data: AdminData; booking: BookingRequest }) {
  const { id, confirmed, confirmedTotal } = booking;
  const estimate = websiteEstimate(data, booking);
  const send = useServerFn(confirmBooking);
  const { busy, save } = useSave();
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-lg bg-muted p-3"
      onSubmit={(event) => {
        const sendEmail =
          (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") !== "no-email";
        const form = formValues(event);
        const question = sendEmail
          ? "Email the confirmation and voucher to the guest now?"
          : "Confirm without emailing? You will need to send the voucher to the guest yourself.";
        if (!window.confirm(question)) return;
        void save(
          () =>
            send({
              data: { id, totalTnd: form.number("total"), note: form.text("message"), sendEmail },
            }),
          sendEmail ? "Confirmation and voucher sent" : "Confirmed without email",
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
          defaultValue={confirmedTotal ?? estimate?.total ?? ""}
          className={inputClass}
        />
      </Field>
      <div className="min-w-60 flex-1">
        <Field label="Message to guest (optional)">
          <input name="message" maxLength={1000} className={inputClass} />
        </Field>
      </div>
      <Button type="submit" value="email" disabled={busy || !hasEmail(booking.email)}>
        {busy ? "Working…" : confirmed ? "Resend voucher" : "Confirm and email"}
      </Button>
      <Button type="submit" value="no-email" variant="outline" disabled={busy}>
        Confirm without email
      </Button>
      <p className="w-full text-xs text-muted-foreground">
        {estimate
          ? `Website estimate: ${estimate.total.toFixed(3)} TND${
              estimate.offer
                ? `, including ${estimate.offer.name.en} (−${estimate.discount.toFixed(3)} TND)`
                : ""
            }. Check it before you confirm.`
          : "No automatic estimate for this room and party. Enter the quoted total."}
      </p>
    </form>
  );
}

const tones: Record<string, string> = {
  confirmed: "bg-[#d8f2e3] text-[#10663a]",
  pending: "bg-[var(--accent)] text-[var(--gold)]",
  cancelled: "bg-muted text-muted-foreground",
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
  const [kind, setKind] = useState<"bookings" | "enquiries">("bookings");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = (...values: string[]) => !query || values.join(" ").toLowerCase().includes(query);
  const bookings = data.bookingRequests.filter(
    (b) =>
      (status === "all" || displayStatus(b) === status) &&
      matches(...guestNames(b), b.email, b.phone, reference(b.id)),
  );
  const enquiries = data.contactSubmissions.filter(
    (c) =>
      (status === "all" || c.status === status) &&
      matches(c.guestName, c.email, c.message, reference(c.id, "NE")),
  );
  const statuses =
    kind === "bookings"
      ? ["all", "pending", "confirmed", "cancelled"]
      : ["all", ...requestStatuses];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Showing your most recent requests. This list refreshes every minute.
      </p>
      <div className="flex gap-2">
        {(["bookings", "enquiries"] as const).map((value) => (
          <Button
            key={value}
            variant={kind === value ? "default" : "outline"}
            aria-pressed={kind === value}
            onClick={() => {
              setKind(value);
              setStatus("all");
            }}
          >
            {value === "bookings"
              ? `Bookings (${data.bookingRequests.length})`
              : `Enquiries (${data.contactSubmissions.length})`}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-60 flex-1">
          <Field label="Search name, email, phone or reference">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Status">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={inputClass}
          >
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </Field>
        {kind === "bookings" && (
          <Button
            variant="outline"
            disabled={bookings.length === 0}
            onClick={() => downloadBookings(data, bookings)}
          >
            Export to Excel (CSV)
          </Button>
        )}
      </div>
      {(kind === "bookings" ? bookings : enquiries).length === 0 && (
        <p className="text-sm">Nothing matches. Clear the search or choose another status.</p>
      )}
      {kind === "bookings" &&
        bookings.map((b) => {
          const whatsapp = whatsappLink(b.phone);
          return (
            <article key={b.id} className={cardClass}>
              <Status value={displayStatus(b)} />
              <h3 className="text-xl">
                {b.guestName} · {reference(b.id)}
              </h3>
              <p className="text-sm">
                {b.arrival} → {b.departure} · {b.adults} adults
                {b.childAges.length > 0 && ` · children aged ${b.childAges.join(", ")}`} ·{" "}
                {roomName(data, b.roomPreference)} · {b.boardPreference}
              </p>
              {!!b.otherAdults?.length && (
                <p className="text-sm">Other adults: {b.otherAdults.join(", ")}</p>
              )}
              <p className="text-sm">
                {hasEmail(b.email) ? (
                  <a className="underline" href={`mailto:${b.email}`}>
                    {b.email}
                  </a>
                ) : (
                  "No email"
                )}{" "}
                {[b.phone, b.country, b.language.toUpperCase(), b.displayCurrency]
                  .filter(Boolean)
                  .join(" · ")}
                {whatsapp && (
                  <>
                    {" · "}
                    <a className="underline" href={whatsapp} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </>
                )}
              </p>
              {b.extras && <p className="text-sm whitespace-pre-wrap">{b.extras}</p>}
              {b.promoCode && <p className="text-sm">Promotion code: {b.promoCode}</p>}
              <p className="text-xs text-muted-foreground">Received {received(b.createdAt)}</p>
              {b.emailError && (
                <p className="text-sm text-destructive">Last email failed: {b.emailError}</p>
              )}
              {displayStatus(b) === "confirmed" && (
                <Button variant="outline" onClick={() => openVoucher(data, b)}>
                  Print voucher
                </Button>
              )}
              {b.status !== "closed" && <Confirm data={data} booking={b} />}
              <Manage booking={b} />
            </article>
          );
        })}
      {kind === "enquiries" &&
        enquiries.map((c) => (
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
            <Review item={c} />
          </article>
        ))}
    </div>
  );
}

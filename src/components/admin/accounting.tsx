import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { recordPayment, voidPayment } from "@/lib/admin.functions";
import { localDate, reference, toCsv } from "@/lib/admin-insights";
import {
  paymentMethods,
  statement,
  summarise,
  touristTax,
  vatRate,
  type Payment,
} from "@/lib/accounting";
import type { AdminData, BookingRequest } from "@/lib/website-content";
import { cardClass, Field, formValues, inputClass, useSave } from "./shared";
import { Reports } from "./reports";
import { openStatement } from "./statement";

const tnd = (value: number) => `${value.toFixed(3)} TND`;

function download(name: string, rows: (string | number)[][]) {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

function Account({ data, booking }: { data: AdminData; booking: BookingRequest }) {
  const record = useServerFn(recordPayment);
  const cancel = useServerFn(voidPayment);
  const { busy, save } = useSave();
  const s = statement(booking, data.payments);
  const payments = data.payments.filter((p: Payment) => p.bookingId === booking.id);
  const state =
    s.balance === 0 ? "Paid" : s.balance < 0 ? `Refund due ${tnd(-s.balance)}` : tnd(s.balance);
  return (
    <details className={cardClass}>
      <summary className="cursor-pointer text-sm">
        <strong>{booking.guestName}</strong> · {reference(booking.id)} · {booking.arrival}
        {booking.status === "closed" && " · cancelled"} · total {tnd(s.total)} ·{" "}
        <span className={s.balance > 0 ? "font-semibold text-destructive" : "font-semibold"}>
          {s.balance > 0 ? `due ${state}` : state}
        </span>
      </summary>
      <p className="text-sm">
        Accommodation {tnd(s.accommodation)} (VAT {tnd(s.vat)}) · tourist tax {tnd(s.tax)} · stamp{" "}
        {tnd(s.fee)} · received {tnd(s.paid)}
      </p>
      {payments.length > 0 && (
        <ul className="space-y-1 text-sm">
          {payments.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2">
              <span className={p.voided ? "text-muted-foreground line-through" : ""}>
                {p.paidOn} · {tnd(p.amount)} · {p.method}
                {p.note && ` · ${p.note}`}
              </span>
              {p.voided ? (
                "(voided)"
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Void the payment of ${tnd(p.amount)}?`))
                      void save(() => cancel({ data: { id: p.id } }), "Payment voided");
                  }}
                >
                  Void
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-wrap items-end gap-3 rounded-lg bg-muted p-3"
        onSubmit={(event) => {
          const element = event.currentTarget;
          const form = formValues(event);
          const method = paymentMethods.find((m) => m === form.text("method")) ?? "cash";
          const amount = form.number("amount");
          void save(
            () =>
              record({
                data: {
                  bookingId: booking.id,
                  amount,
                  method,
                  paidOn: form.text("paidOn"),
                  note: form.text("note"),
                },
              }),
            amount < 0 ? "Refund recorded" : "Payment recorded",
          ).then((ok) => {
            if (ok) element.reset();
          });
        }}
      >
        <Field label="Amount (negative for a refund)">
          <input name="amount" type="number" step="0.001" required className={inputClass} />
        </Field>
        <Field label="Method">
          <select name="method" className={inputClass}>
            {paymentMethods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input
            name="paidOn"
            type="date"
            required
            defaultValue={localDate()}
            className={inputClass}
          />
        </Field>
        <Field label="Note">
          <input name="note" maxLength={300} className={inputClass} />
        </Field>
        <Button type="submit" disabled={busy}>
          Record
        </Button>
      </form>
      <Button variant="outline" onClick={() => openStatement(data, booking)}>
        Print statement
      </Button>
    </details>
  );
}

export function Accounting({ data }: { data: AdminData }) {
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [withCancelled, setWithCancelled] = useState(false);
  const [owingOnly, setOwingOnly] = useState(false);
  const bookings = data.bookingRequests
    .filter(
      (b) =>
        b.confirmed &&
        (withCancelled || b.status !== "closed" || statement(b, data.payments).paid !== 0) &&
        (!month || b.arrival.startsWith(month)),
    )
    .sort((a, b) => a.arrival.localeCompare(b.arrival));
  const totals = summarise(bookings, data.payments);
  const shown = owingOnly
    ? bookings.filter((b) => statement(b, data.payments).balance > 0)
    : bookings;
  const figures = [
    ["Billed to guests", totals.total],
    ["Received", totals.paid],
    ["Still due", totals.outstanding],
    ["Accommodation excl. VAT", totals.net],
    [`VAT ${Math.round(vatRate * 100)}%`, totals.vat],
    ["Tourist tax", totals.tax],
  ] as const;
  const exportCsv = () =>
    download(`nahrawess-accounts-${month || "all"}.csv`, [
      [
        "Reference",
        "Guest",
        "Arrival",
        "Departure",
        "Cancelled",
        "Accommodation",
        "Excl. VAT",
        "VAT",
        "Tourist tax",
        "Stamp",
        "Total",
        "Received",
        "Balance",
      ],
      ...bookings.map((b) => {
        const s = statement(b, data.payments);
        return [
          reference(b.id),
          b.guestName,
          b.arrival,
          b.departure,
          b.status === "closed" ? "yes" : "no",
          s.accommodation,
          s.net,
          s.vat,
          s.tax,
          s.fee,
          s.total,
          s.paid,
          s.balance,
        ];
      }),
    ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Arrival month (clear for all)">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={inputClass}
          />
        </Field>
        <label className="flex items-center gap-2 py-2 text-sm">
          <input
            type="checkbox"
            checked={withCancelled}
            onChange={(e) => setWithCancelled(e.target.checked)}
          />
          Include cancelled bookings
        </label>
        <label className="flex items-center gap-2 py-2 text-sm">
          <input
            type="checkbox"
            checked={owingOnly}
            onChange={(e) => setOwingOnly(e.target.checked)}
          />
          List unpaid only
        </label>
        <Button variant="outline" disabled={!bookings.length} onClick={exportCsv}>
          Export for the accountant (CSV)
        </Button>
      </div>
      <Reports data={data} month={month} />
      <h2 className="text-xl">Accounts</h2>
      <dl className="grid gap-3 sm:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-xl font-semibold">{tnd(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm">
        Received by method:{" "}
        {totals.byMethod.map((m) => `${m.method} ${m.amount.toFixed(3)}`).join(" · ")}
      </p>
      {shown.length === 0 && (
        <p className="text-sm">No confirmed bookings to show. Confirm a request to bill it.</p>
      )}
      {shown.map((b) => (
        <Account key={b.id} data={data} booking={b} />
      ))}
      <p className="text-xs text-muted-foreground">
        Totals cover confirmed bookings among the 1,000 most recent requests. Tourist tax is TND{" "}
        {touristTax.foreign} per person per night for foreign guests and TND {touristTax.resident}{" "}
        for Tunisian and Maghreb guests, up to {touristTax.maxNights} nights, children of 12 and
        under exempt. It is worked out from the country the guest typed, so check these rules with
        your accountant.
      </p>
    </div>
  );
}

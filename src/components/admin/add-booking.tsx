import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createStaffBooking } from "@/lib/admin.functions";
import { addDays, localDate } from "@/lib/admin-insights";
import { stayEstimate } from "@/lib/seasonal-pricing";
import { stoppedBy } from "@/lib/settings";
import type { AdminData } from "@/lib/website-content";
import { Field, formValues, inputClass, useSave } from "./shared";

/** Bookings taken by phone or at the desk. They are saved as confirmed, without an email. */
export function AddBooking({ data }: { data: AdminData }) {
  const send = useServerFn(createStaffBooking);
  const { busy, save } = useSave();
  const [open, setOpen] = useState(false);
  const [arrival, setArrival] = useState(localDate());
  const [departure, setDeparture] = useState(localDate(new Date(), 1));
  const [adults, setAdults] = useState(2);
  const [room, setRoom] = useState(data.rooms[0]?.id ?? "");
  const [board, setBoard] = useState<"DP" | "ALL_INCLUSIVE_SOFT">("DP");
  const [total, setTotal] = useState("");
  const estimate = stayEstimate(
    arrival,
    departure,
    adults,
    0,
    room,
    board,
    data.seasons.filter((s) => s.active),
    data.settings.offers,
  );
  const suggested = estimate && "total" in estimate ? estimate.total : undefined;
  const closed = stoppedBy(data.settings.stopSales, room, arrival, departure);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus size={16} />
          Add booking
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a booking</DialogTitle>
          <DialogDescription>
            For phone and desk bookings. Saved as confirmed; no email is sent.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            const form = formValues(event);
            const children = form
              .text("children")
              .split(/[\s,]+/)
              .filter(Boolean)
              .map(Number);
            void save(
              () =>
                send({
                  data: {
                    guestName: form.text("guest"),
                    otherAdults: Array.from({ length: Math.max(0, adults - 1) }, (_, i) =>
                      form.text(`adult-${i}`),
                    ).filter(Boolean),
                    phone: form.text("phone"),
                    email: form.text("email"),
                    country: form.text("country"),
                    notes: form.text("notes"),
                    arrival,
                    departure,
                    adults,
                    children,
                    room,
                    board,
                    totalTnd: Number(total || suggested),
                  },
                }),
              "Booking added",
            ).then((ok) => {
              if (ok) {
                setOpen(false);
                setTotal("");
              }
            });
          }}
        >
          <Field label="Arrival">
            <input
              type="date"
              required
              min={localDate()}
              value={arrival}
              onChange={(e) => {
                setArrival(e.target.value);
                if (departure <= e.target.value) setDeparture(addDays(e.target.value, 1));
              }}
              className={inputClass}
            />
          </Field>
          <Field label="Departure">
            <input
              type="date"
              required
              min={arrival}
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Room">
            <select value={room} onChange={(e) => setRoom(e.target.value)} className={inputClass}>
              {data.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name[0]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Board">
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value === "DP" ? "DP" : "ALL_INCLUSIVE_SOFT")}
              className={inputClass}
            >
              <option value="DP">Half board</option>
              <option value="ALL_INCLUSIVE_SOFT">All Inclusive Soft</option>
            </select>
          </Field>
          <Field label="Adults">
            <input
              type="number"
              min={1}
              max={20}
              required
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className={inputClass}
            />
          </Field>
          <Field label="Children’s ages (e.g. 4, 9)">
            <input name="children" pattern="[0-9, ]*" className={inputClass} />
          </Field>
          <Field label="Main guest (first and last name)">
            <input name="guest" required maxLength={100} className={inputClass} />
          </Field>
          {Array.from({ length: Math.max(0, Math.min(adults, 20) - 1) }, (_, i) => (
            <Field key={i} label={`Adult ${i + 2} name (optional)`}>
              <input name={`adult-${i}`} minLength={2} maxLength={100} className={inputClass} />
            </Field>
          ))}
          <Field label="Phone">
            <input name="phone" maxLength={50} className={inputClass} />
          </Field>
          <Field label="Email (optional)">
            <input name="email" type="email" maxLength={255} className={inputClass} />
          </Field>
          <Field label="Country">
            <input name="country" maxLength={100} className={inputClass} />
          </Field>
          <Field label="Accommodation total (TND)">
            <input
              type="number"
              min="0.001"
              step="0.001"
              required={suggested === undefined}
              value={total}
              placeholder={suggested === undefined ? "Enter the quote" : suggested.toFixed(3)}
              onChange={(e) => setTotal(e.target.value)}
              className={inputClass}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes">
              <textarea name="notes" rows={2} maxLength={5000} className={inputClass} />
            </Field>
          </div>
          {closed && (
            <p className="text-sm text-destructive sm:col-span-2">
              Sales are stopped for this room on these dates. You can still save.
            </p>
          )}
          <Button type="submit" disabled={busy} className="sm:col-span-2">
            {busy ? "Saving…" : "Save booking"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

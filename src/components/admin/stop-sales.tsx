import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveSettings } from "@/lib/admin.functions";
import { localDate } from "@/lib/admin-insights";
import { stopSaleSchema, type StopSale } from "@/lib/settings";
import type { AdminData } from "@/lib/website-content";
import { roomName } from "./booking-actions";
import { cardClass, Checks, Field, formValues, inputClass, useSave } from "./shared";

export function StopSales({ data }: { data: AdminData }) {
  const send = useServerFn(saveSettings);
  const { busy, save } = useSave();
  const periods = [...data.settings.stopSales].sort((a, b) => a.from.localeCompare(b.from));
  const store = (value: StopSale[], done: string) =>
    save(() => send({ data: { section: "stopSales", value } }), done);
  const today = localDate();
  // Requests already received for nights that are now closed need a decision from staff.
  const affected = (period: StopSale) =>
    data.bookingRequests.filter(
      (b) =>
        b.status !== "closed" &&
        (period.rooms.length === 0 || period.rooms.includes(b.roomPreference)) &&
        b.arrival <= period.to &&
        b.departure > period.from,
    ).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Guests cannot send an online request that includes a closed night. This does not cancel
        requests you already have.
      </p>
      <form
        className={cardClass}
        onSubmit={(event) => {
          const element = event.currentTarget;
          const form = formValues(event);
          const period = stopSaleSchema.safeParse({
            id: crypto.randomUUID(),
            from: form.text("from"),
            to: form.text("to"),
            rooms: form.list("rooms"),
            note: form.text("note"),
          });
          if (!period.success) return void toast.error(period.error.issues[0]?.message);
          void store([...periods, period.data], "Stop sale added").then((ok) => {
            if (ok) element.reset();
          });
        }}
      >
        <h2 className="text-xl">New stop sale</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First closed night">
            <input name="from" type="date" required className={inputClass} />
          </Field>
          <Field label="Last closed night">
            <input name="to" type="date" required className={inputClass} />
          </Field>
        </div>
        <Checks
          name="rooms"
          legend="Rooms to close (tick none to close the whole hotel)"
          options={data.rooms.map((room) => [room.id, room.name[0]] as const)}
        />
        <Field label="Staff note (guests do not see it)">
          <input name="note" maxLength={600} className={inputClass} />
        </Field>
        <Button type="submit" disabled={busy}>
          Stop sales
        </Button>
      </form>
      {periods.length === 0 && <p className="text-sm">No stop sales. Every date is open.</p>}
      {periods.map((period) => (
        <article key={period.id} className={cardClass}>
          <h3 className="text-lg">
            {period.from} to {period.to}
            {period.to < today && " (past)"}
          </h3>
          <p className="text-sm">
            {period.rooms.length
              ? period.rooms.map((id) => roomName(data, id)).join(", ")
              : "Whole hotel"}
          </p>
          {period.note && <p className="text-sm text-muted-foreground">{period.note}</p>}
          {period.to >= today && affected(period) > 0 && (
            <p className="text-sm text-destructive">
              Open requests touching these nights: {affected(period)}. Check them under Requests.
            </p>
          )}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (window.confirm("Reopen these dates for online requests?"))
                void store(
                  periods.filter((p) => p.id !== period.id),
                  "Dates reopened",
                );
            }}
          >
            Reopen
          </Button>
        </article>
      ))}
    </div>
  );
}

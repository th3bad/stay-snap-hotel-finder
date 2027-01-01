import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveSettings } from "@/lib/admin.functions";
import { localDate } from "@/lib/admin-insights";
import { roomNightPrice } from "@/lib/occupancy-pricing";
import { seasonFor } from "@/lib/seasonal-pricing";
import { offerSchema, type Offer } from "@/lib/settings";
import type { AdminData } from "@/lib/website-content";
import { cardClass, Checks, Field, formValues, inputClass, Trilingual, useSave } from "./shared";

const boards = [
  ["DP", "Half board (DP)"],
  ["ALL_INCLUSIVE_SOFT", "All Inclusive Soft"],
] as const;

/** What the percentage does to the published price on the first night of the offer. */
function Example({ data, date, percent }: { data: AdminData; date: string; percent: number }) {
  const season = seasonFor(
    date,
    data.seasons.filter((s) => s.active),
  );
  if (!season || !(percent > 0) || percent > 90)
    return (
      <p className="text-sm text-muted-foreground">
        Enter a percentage and a first night with published rates to see the reduced price.
      </p>
    );
  const base = season.dp ?? season.ais;
  const line = (label: string, adults: 1 | 2) => {
    const room = roomNightPrice(base, adults, season.single);
    if (room === null) return null;
    const price = room / adults;
    return (
      <span className="me-4">
        {label}: {price.toFixed(3)} → <strong>{(price * (1 - percent / 100)).toFixed(3)}</strong>{" "}
        TND
      </span>
    );
  };
  return (
    <p className="text-sm">
      On {date} ({season.dp === null ? "All Inclusive" : "half board"}), per person per night:{" "}
      {line("demi-double", 2)}
      {line("single", 1)}
    </p>
  );
}

function OfferForm({ data, offer }: { data: AdminData; offer?: Offer }) {
  const send = useServerFn(saveSettings);
  const { busy, save } = useSave();
  const [percent, setPercent] = useState(offer?.percent ?? 10);
  const [from, setFrom] = useState(offer?.stayFrom ?? localDate());
  const others = data.settings.offers.filter((o) => o.id !== offer?.id);
  const store = (value: Offer[], done: string) =>
    save(() => send({ data: { section: "offers", value } }), done);
  return (
    <form
      className={cardClass}
      onSubmit={(event) => {
        const element = event.currentTarget;
        const form = formValues(event);
        const parsed = offerSchema.safeParse({
          id: offer?.id ?? crypto.randomUUID(),
          name: form.words("name"),
          percent: form.number("percent"),
          stayFrom: form.text("stayFrom"),
          stayTo: form.text("stayTo"),
          bookFrom: form.text("bookFrom"),
          bookTo: form.text("bookTo"),
          rooms: form.list("rooms"),
          boards: form.list("boards"),
          minNights: form.number("minNights"),
          active: form.checked("active"),
        });
        if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message);
        void store([...others, parsed.data], "Offer saved").then((ok) => {
          if (ok && !offer) element.reset();
        });
      }}
    >
      <h3 className="text-lg">
        {offer ? `${offer.name.en} (−${offer.percent}%)` : "New special offer"}
        {offer && !offer.active && " — paused"}
      </h3>
      <Trilingual
        name="name"
        label="Offer name"
        value={offer ? [offer.name.en, offer.name.fr, offer.name.ar] : undefined}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Reduction (%)">
          <input
            name="percent"
            type="number"
            min="0.5"
            max="90"
            step="0.5"
            required
            defaultValue={offer?.percent ?? 10}
            onChange={(e) => setPercent(Number(e.target.value))}
            className={inputClass}
          />
        </Field>
        <Field label="First night">
          <input
            name="stayFrom"
            type="date"
            required
            defaultValue={offer?.stayFrom ?? localDate()}
            onChange={(e) => setFrom(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Last night">
          <input
            name="stayTo"
            type="date"
            required
            defaultValue={offer?.stayTo}
            className={inputClass}
          />
        </Field>
        <Field label="Minimum nights">
          <input
            name="minNights"
            type="number"
            min={1}
            max={60}
            required
            defaultValue={offer?.minNights ?? 1}
            className={inputClass}
          />
        </Field>
        <Field label="Book from (optional)">
          <input
            name="bookFrom"
            type="date"
            defaultValue={offer?.bookFrom}
            className={inputClass}
          />
        </Field>
        <Field label="Book until (optional)">
          <input name="bookTo" type="date" defaultValue={offer?.bookTo} className={inputClass} />
        </Field>
      </div>
      <Checks
        name="rooms"
        legend="Rooms (tick none for every room)"
        options={data.rooms.map((room) => [room.id, room.name[0]] as const)}
        selected={offer?.rooms}
      />
      <Checks
        name="boards"
        legend="Board (tick none for both)"
        options={boards}
        selected={offer?.boards}
      />
      <Example data={data} date={from} percent={percent} />
      <label className="flex items-center gap-2 text-sm">
        <input name="active" type="checkbox" defaultChecked={offer?.active ?? true} />
        Active on the website
      </label>
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>
          {offer ? "Save offer" : "Add offer"}
        </Button>
        {offer && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Delete the offer “${offer.name.en}”?`))
                void store(others, "Offer deleted");
            }}
          >
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}

export function Offers({ data }: { data: AdminData }) {
  const offers = [...data.settings.offers].sort((a, b) => a.stayFrom.localeCompare(b.stayFrom));
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        The percentage comes off the demi-double or single price. Sea view and suite supplements
        stay full price. Offers do not add up: each night gets the highest one that applies.
      </p>
      {offers.map((offer) => (
        <OfferForm key={offer.id} data={data} offer={offer} />
      ))}
      <OfferForm data={data} />
    </div>
  );
}

import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { clearExchangeRate, saveExchangeRate, saveSeason } from "@/lib/admin.functions";
import type { AdminData, AdminSeason } from "@/lib/website-content";
import { RateCalendar } from "./rate-calendar";
import { cardClass, Field, formValues, inputClass, useSave } from "./shared";

const amounts = [
  ["dp", "Half board (DP), blank if not sold"],
  ["ais", "All Inclusive Soft"],
  ["single", "Single supplement"],
  ["sea", "Sea supplement"],
  ["family", "Family supplement"],
  ["junior", "Junior Suite supplement"],
] as const;

function SeasonForm({ season }: { season?: AdminSeason }) {
  const send = useServerFn(saveSeason);
  const { busy, save } = useSave();
  return (
    <form
      className={cardClass}
      onSubmit={(event) => {
        const form = formValues(event);
        void save(() =>
          send({
            data: {
              id: season?.id ?? null,
              from: form.text("from"),
              to: form.text("to"),
              dp: form.text("dp") === "" ? null : form.number("dp"),
              ais: form.number("ais"),
              single: form.number("single"),
              sea: form.number("sea"),
              family: form.number("family"),
              junior: form.number("junior"),
              minimum: form.number("minimum"),
              active: form.checked("active"),
            },
          }),
        );
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Field label="First night">
          <input
            name="from"
            type="date"
            required
            defaultValue={season?.from}
            className={inputClass}
          />
        </Field>
        <Field label="Last night">
          <input name="to" type="date" required defaultValue={season?.to} className={inputClass} />
        </Field>
        {amounts.map(([key, label]) => (
          <Field key={key} label={`${label} (TND)`}>
            <input
              name={key}
              type="number"
              min={0}
              step="0.001"
              required={key !== "dp"}
              defaultValue={season?.[key] ?? ""}
              className={inputClass}
            />
          </Field>
        ))}
        <Field label="Minimum nights">
          <input
            name="minimum"
            type="number"
            min={1}
            max={30}
            required
            defaultValue={season?.minimum ?? 1}
            className={inputClass}
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input name="active" type="checkbox" defaultChecked={season?.active ?? true} />
        Published
      </label>
      <Button type="submit" disabled={busy}>
        {season ? "Save season" : "Add season"}
      </Button>
    </form>
  );
}

export function Rates({ data }: { data: AdminData }) {
  const send = useServerFn(saveExchangeRate);
  const clear = useServerFn(clearExchangeRate);
  const { busy, save } = useSave();
  return (
    <div className="space-y-4">
      <RateCalendar data={data} />
      <form
        className={cardClass}
        onSubmit={(event) => {
          const form = formValues(event);
          void save(() => send({ data: { tndPerUnit: form.number("rate") } }));
        }}
      >
        <Field label="Your exchange rate: TND for 1 EUR (leave empty to use the automatic daily rate)">
          <input
            name="rate"
            type="number"
            min="0.000001"
            step="0.000001"
            required
            defaultValue={data.eurRate ?? ""}
            className={`${inputClass} max-w-48`}
          />
        </Field>
        <Button type="submit" disabled={busy}>
          Save exchange rate
        </Button>
        {data.eurRate !== null ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void save(() => clear(), "Using the automatic rate")}
          >
            Use the automatic rate
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            {data.effectiveEurRate
              ? `Automatic rate in use: 1 EUR = ${data.effectiveEurRate.toFixed(3)} TND.`
              : "The automatic rate is unavailable right now."}
          </p>
        )}
      </form>
      <p className="text-sm text-muted-foreground">
        Changes are public immediately. Published seasons cannot overlap.
      </p>
      {data.seasons.map((season) => (
        <SeasonForm key={season.id} season={season} />
      ))}
      <h2 className="text-2xl">New season</h2>
      <SeasonForm />
    </div>
  );
}

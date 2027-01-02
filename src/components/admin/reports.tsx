import { Button } from "@/components/ui/button";
import { localDate, monthReport } from "@/lib/admin-insights";
import type { AdminData } from "@/lib/website-content";
import { cardClass } from "./shared";

/** Twelve months ending with `month`. */
const lastTwelve = (month: string) =>
  Array.from({ length: 12 }, (_, i) => {
    const [year, number] = month.split("-").map(Number);
    return new Date(Date.UTC(year!, number! - 12 + i, 1)).toISOString().slice(0, 7);
  });

export function Reports({ data, month }: { data: AdminData; month: string }) {
  const shown = month || localDate().slice(0, 7);
  const report = monthReport(data, shown);
  const trend = lastTwelve(shown).map((m) => ({ month: m, ...monthReport(data, m) }));
  const peak = Math.max(1, ...trend.map((t) => t.revenue));
  const money = (value: number | null) => (value === null ? "–" : `${value.toFixed(3)} TND`);
  const figures = [
    ["Accommodation revenue", money(report.revenue)],
    ["Bookings", String(report.bookings)],
    ["Room nights", String(report.roomNights)],
    ["Average daily rate", money(report.adr)],
    ["Revenue per available room", money(report.revPar)],
    ["Occupancy", report.occupancy === null ? "–" : `${report.occupancy}%`],
  ];
  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">Report for {shown}</h2>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-muted p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="text-sm font-semibold">Revenue, 12 months</h3>
      <ol className="trend">
        {trend.map((t) => (
          <li key={t.month} title={`${t.month}: ${money(t.revenue)}`}>
            <span className="trend-value">{t.revenue ? Math.round(t.revenue) : ""}</span>
            <span className="trend-bar" style={{ height: `${(t.revenue / peak) * 100}px` }} />
            <span>{t.month.slice(5)}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">
        Confirmed bookings, counted in the month of arrival, before tourist tax.
        {report.occupancy === null &&
          " Enter the number of rooms under Rooms to see occupancy and revenue per room."}
      </p>
    </section>
  );
}

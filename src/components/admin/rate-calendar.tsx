import { useState } from "react";
import { addDays, localDate } from "@/lib/admin-insights";
import { stayEstimate, type Board } from "@/lib/seasonal-pricing";
import { stoppedBy } from "@/lib/settings";
import type { AdminData } from "@/lib/website-content";
import { cardClass, Field, inputClass } from "./shared";

/** What a guest is quoted per night, for each room, including offers and stop sales. */
export function RateCalendar({ data }: { data: AdminData }) {
  const [start, setStart] = useState(localDate());
  const [board, setBoard] = useState<Board>("DP");
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  const seasons = data.seasons.filter((s) => s.active);
  return (
    <section className={cardClass}>
      <h2 className="text-xl">Rate calendar</h2>
      <div className="flex flex-wrap gap-3">
        <Field label="From">
          <input
            type="date"
            value={start}
            onChange={(e) => e.target.value && setStart(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Rate plan">
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as Board)}
            className={inputClass}
          >
            <option value="DP">Half board</option>
            <option value="ALL_INCLUSIVE_SOFT">All Inclusive Soft</option>
          </select>
        </Field>
      </div>
      <div className="overflow-x-auto">
        <table className="rate-grid">
          <thead>
            <tr>
              <th scope="col">Room (TND per night)</th>
              {days.map((day) => (
                <th scope="col" key={day}>
                  {day.slice(8)}/{day.slice(5, 7)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rooms
              .filter((r) => r.active)
              .map((room) => (
                <tr key={room.id}>
                  <th scope="row">
                    {room.name[0]}
                    <small>{room.defaultAdults} adults</small>
                  </th>
                  {days.map((day) => {
                    if (stoppedBy(data.settings.stopSales, room.id, day, addDays(day, 1)))
                      return (
                        <td key={day} className="tape-closed">
                          closed
                        </td>
                      );
                    const estimate = stayEstimate(
                      day,
                      addDays(day, 1),
                      room.defaultAdults,
                      0,
                      room.id,
                      board,
                      seasons,
                      data.settings.offers,
                    );
                    return estimate && "total" in estimate && estimate.total !== undefined ? (
                      <td key={day} className={estimate.offer ? "rate-offer" : ""}>
                        {Math.round(estimate.total)}
                      </td>
                    ) : (
                      <td key={day} className="text-muted-foreground">
                        –
                      </td>
                    );
                  })}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Highlighted prices include a special offer. A dash means the price is quoted by hand. To
        change prices edit the seasons below.
      </p>
    </section>
  );
}

import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BedDouble, Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type RoomType } from "@/lib/hotel-facts";
import { localDate } from "@/lib/admin-insights";
import { nightsBetween } from "@/lib/booking-schema";
import { stayEstimate } from "@/lib/seasonal-pricing";
import { stoppedBy } from "@/lib/settings";
import { useHotel, type Words } from "./context";
import { RateNote, useMoney } from "./money";

const types: [string, Words][] = [
  ["single", ["Single room", "Chambre single", "غرفة مفردة"]],
  ["double", ["Double / twin room", "Chambre double / twin", "غرفة مزدوجة / توأم"]],
  ["triple", ["Triple room", "Chambre triple", "غرفة ثلاثية"]],
  ["family", ["Family room", "Chambre familiale", "غرفة عائلية"]],
  ["suite", ["Suite", "Suite", "جناح"]],
];
const views: [string, Words][] = [
  ["garden", ["Garden view", "Vue jardin", "إطلالة على الحديقة"]],
  ["sea", ["Sea view", "Vue mer", "إطلالة على البحر"]],
];
const typeOf = (room: RoomType) => {
  const name = room.name[0].toLowerCase();
  return ["suite", "family", "triple", "single"].find((key) => name.includes(key)) ?? "double";
};
const viewOf = (room: RoomType) => {
  const name = room.name[0].toLowerCase();
  return name.includes("sea") ? "sea" : name.includes("garden") ? "garden" : "";
};
const facts = (text: string) =>
  text
    .split("·")
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter(Boolean);

type Stay = { arrival: string; departure: string; adults: number };

/** Published price of the room for one night, averaged over the chosen dates. */
function useNightPrice() {
  const { seasons, settings } = useHotel();
  return (room: RoomType, stay: Stay) => {
    const today = localDate();
    let { arrival, departure } = stay;
    let adults = stay.adults;
    if (!arrival || !departure || departure <= arrival) {
      // No dates yet: show the next night that has published rates.
      const season = seasons
        .filter((s) => s.to >= today)
        .sort((a, b) => a.from.localeCompare(b.from))[0];
      if (!season) return null;
      arrival = season.from > today ? season.from : today;
      const next = new Date(`${arrival}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      departure = next.toISOString().slice(0, 10);
      adults = room.defaultAdults;
    }
    const estimate = stayEstimate(
      arrival,
      departure,
      adults,
      0,
      room.id,
      "DP",
      seasons,
      settings.offers,
    );
    const result =
      estimate && "total" in estimate
        ? estimate
        : stayEstimate(
            arrival,
            departure,
            adults,
            0,
            room.id,
            "ALL_INCLUSIVE_SOFT",
            seasons,
            settings.offers,
          );
    return result && "total" in result && result.total !== undefined
      ? {
          price: result.total / nightsBetween(arrival, departure),
          offer: result.offer,
          board: estimate && "total" in estimate ? "DP" : "All Inclusive Soft",
          adults,
        }
      : null;
  };
}

function Slider({
  room,
  index,
  setIndex,
}: {
  room: RoomType;
  index: number;
  setIndex: (i: number) => void;
}) {
  const { t } = useHotel();
  const count = room.photos.length;
  const photo = room.photos[index] ?? room.photos[0];
  if (!photo)
    return (
      <div className="room-slider room-slider-empty">
        <BedDouble size={36} />
        <p>{t(["Photos coming soon", "Photos à venir", "الصور قريباً"])}</p>
      </div>
    );
  return (
    <div className="room-slider">
      <img src={photo.src} alt={t(photo.alt)} loading="lazy" />
      {count > 1 && (
        <>
          <button
            type="button"
            className="slider-arrow previous"
            aria-label={t(["Previous photo", "Photo précédente", "الصورة السابقة"])}
            onClick={() => setIndex((index + count - 1) % count)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="slider-arrow next"
            aria-label={t(["Next photo", "Photo suivante", "الصورة التالية"])}
            onClick={() => setIndex((index + 1) % count)}
          >
            <ChevronRight size={18} />
          </button>
          <span className="slider-count" dir="ltr">
            {index + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
}

function RoomRow({ room, stay, onView }: { room: RoomType; stay: Stay; onView: () => void }) {
  const { t, settings, language } = useHotel();
  const money = useMoney();
  const nightPrice = useNightPrice();
  const [index, setIndex] = useState(0);
  const price = nightPrice(room, stay);
  const closed = stoppedBy(settings.stopSales, room.id, stay.arrival, stay.departure);
  const search = {
    room: room.id,
    adults: stay.arrival ? stay.adults : room.defaultAdults,
    ...(stay.arrival && { arrival: stay.arrival }),
    ...(stay.departure && { departure: stay.departure }),
  };
  return (
    <article className="room-row">
      <Slider room={room} index={index} setIndex={setIndex} />
      <div className="room-row-copy">
        <h2>{t(room.name)}</h2>
        <ul className="room-facts">
          {facts(t(room.description))
            .slice(0, 4)
            .map((fact) => (
              <li key={fact}>
                <Check size={14} />
                {fact}
              </li>
            ))}
        </ul>
        <p>{t(room.rateNote)}</p>
      </div>
      <div className="room-row-price">
        {closed ? (
          <strong className="text-destructive">
            {t(["Closed on these dates", "Fermé à ces dates", "مغلقة في هذه التواريخ"])}
          </strong>
        ) : price ? (
          <>
            <strong>{money.format(price.price)}</strong>
            <small>
              {t(["per night", "par nuit", "لليلة"])} · {price.adults}{" "}
              {price.adults === 1
                ? t(["adult", "adulte", "بالغ"])
                : t(["adults", "adultes", "بالغين"])}{" "}
              · {price.board}
            </small>
            {price.offer && (
              <span className="offer-line">
                {price.offer.name[language] || price.offer.name.en} −{price.offer.percent}%
              </span>
            )}
          </>
        ) : (
          <strong>{t(["Price on request", "Prix sur demande", "السعر عند الطلب"])}</strong>
        )}
        <Button type="button" onClick={onView}>
          {t(["View room", "Voir la chambre", "عرض الغرفة"])}
          <ArrowRight size={16} />
        </Button>
        {!closed && (
          <Button asChild variant="outline">
            <Link to="/booking" search={search}>
              {t(["Book now", "Réserver", "احجز الآن"])}
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}

export function RoomCollection() {
  const { t, rooms } = useHotel();
  const money = useMoney();
  const nightPrice = useNightPrice();
  const [stay, setStay] = useState<Stay>({ arrival: "", departure: "", adults: 2 });
  const [picked, setPicked] = useState<string[]>([]);
  const [view, setView] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState("recommended");
  const [open, setOpen] = useState<RoomType | null>(null);
  const [index, setIndex] = useState(0);

  const priced = useMemo(
    () => rooms.map((room) => ({ room, price: nightPrice(room, stay)?.price ?? null })),
    [rooms, stay, nightPrice],
  );
  const highest = Math.ceil(Math.max(0, ...priced.map((p) => p.price ?? 0)));
  const shown = priced
    .filter(
      ({ room, price }) =>
        (!picked.length || picked.includes(typeOf(room))) &&
        (!view.length || view.includes(viewOf(room))) &&
        (maxPrice === null || price === null || price <= maxPrice),
    )
    .sort((a, b) =>
      sort === "recommended"
        ? 0
        : ((a.price ?? Infinity) - (b.price ?? Infinity)) * (sort === "low" ? 1 : -1),
    );

  const group = (
    legend: Words,
    options: [string, Words][],
    selected: string[],
    set: (v: string[]) => void,
    of: (r: RoomType) => string,
  ) => (
    <fieldset>
      <legend>{t(legend)}</legend>
      {options
        .filter(([key]) => rooms.some((r) => of(r) === key))
        .map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={selected.includes(key)}
              onChange={(e) =>
                set(e.target.checked ? [...selected, key] : selected.filter((v) => v !== key))
              }
            />
            {t(label)} ({rooms.filter((r) => of(r) === key).length})
          </label>
        ))}
    </fieldset>
  );
  const today = localDate();
  return (
    <section className="room-collection">
      <div className="room-search">
        <label>
          {t(["Check-in", "Arrivée", "الوصول"])}
          <input
            type="date"
            min={today}
            value={stay.arrival}
            onChange={(e) => setStay({ ...stay, arrival: e.target.value })}
          />
        </label>
        <label>
          {t(["Check-out", "Départ", "المغادرة"])}
          <input
            type="date"
            min={stay.arrival || today}
            value={stay.departure}
            onChange={(e) => setStay({ ...stay, departure: e.target.value })}
          />
        </label>
        <label>
          {t(["Adults", "Adultes", "البالغون"])}
          <select
            value={stay.adults}
            onChange={(e) => setStay({ ...stay, adults: Number(e.target.value) })}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="room-browser">
        <aside className="room-filters">
          <h2>{t(["Filter results", "Filtrer", "تصفية النتائج"])}</h2>
          {group(["Room type", "Type de chambre", "نوع الغرفة"], types, picked, setPicked, typeOf)}
          {group(["View", "Vue", "الإطلالة"], views, view, setView, viewOf)}
          {highest > 0 && (
            <label className="price-range">
              {t(["Up to", "Jusqu’à", "حتى"])} {money.format(maxPrice ?? highest)}
              <input
                type="range"
                min={0}
                max={highest}
                value={maxPrice ?? highest}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </label>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setPicked([]);
              setView([]);
              setMaxPrice(null);
            }}
          >
            <RotateCcw size={15} />
            {t(["Reset filters", "Réinitialiser", "إعادة الضبط"])}
          </Button>
        </aside>
        <div className="min-w-0">
          <div className="room-results-head">
            <p aria-live="polite">
              {shown.length} {t(["room types", "types de chambres", "أنواع غرف"])}
            </p>
            <label>
              {t(["Sort by", "Trier par", "ترتيب حسب"])}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recommended">{t(["Recommended", "Recommandé", "موصى به"])}</option>
                <option value="low">
                  {t(["Price: low to high", "Prix croissant", "السعر: من الأقل"])}
                </option>
                <option value="high">
                  {t(["Price: high to low", "Prix décroissant", "السعر: من الأعلى"])}
                </option>
              </select>
            </label>
          </div>
          {shown.map(({ room }) => (
            <RoomRow
              key={room.id}
              room={room}
              stay={stay}
              onView={() => {
                setOpen(room);
                setIndex(0);
              }}
            />
          ))}
          {shown.length === 0 && (
            <p>
              {t([
                "No room matches these filters.",
                "Aucune chambre ne correspond.",
                "لا توجد غرفة مطابقة.",
              ])}
            </p>
          )}
          <RateNote />
          <p className="text-xs text-muted-foreground">
            {t([
              "Prices are the hotel’s TND tariff with VAT, before tourist tax. A request does not reserve a room. Some room types share photos; the hotel confirms your exact room.",
              "Tarifs de l’hôtel en TND, TVA incluse, hors taxe de séjour. Une demande ne réserve pas de chambre. Certaines catégories partagent des photos ; l’hôtel confirme votre chambre.",
              "أسعار الفندق بالدينار شاملة الضريبة على القيمة المضافة دون ضريبة الإقامة. الطلب لا يحجز غرفة. تشترك بعض الفئات في الصور؛ يؤكد الفندق غرفتكم.",
            ])}
          </p>
        </div>
      </div>
      <Dialog open={open !== null} onOpenChange={(value) => !value && setOpen(null)}>
        <DialogContent className="preview-dialog max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{open ? t(open.name) : ""}</DialogTitle>
            <DialogDescription>
              {t([
                "Nahrawess Resort, Hammamet",
                "Nahrawess Resort, Hammamet",
                "منتجع نهراوس، الحمامات",
              ])}
            </DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <Slider room={open} index={index} setIndex={setIndex} />
              <div className="slider-thumbs">
                {open.photos.map((photo, i) => (
                  <button
                    type="button"
                    key={photo.src}
                    aria-current={i === index}
                    onClick={() => setIndex(i)}
                  >
                    <img src={photo.src} alt={t(photo.alt)} loading="lazy" />
                  </button>
                ))}
              </div>
              <ul className="room-facts room-facts-wide">
                {facts(t(open.description)).map((fact) => (
                  <li key={fact}>
                    <Check size={15} />
                    {fact}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground">{t(open.rateNote)}</p>
              <Button asChild>
                <Link
                  to="/booking"
                  search={{
                    room: open.id,
                    adults: stay.arrival ? stay.adults : open.defaultAdults,
                    ...(stay.arrival && { arrival: stay.arrival }),
                    ...(stay.departure && { departure: stay.departure }),
                  }}
                >
                  {t(["Continue to booking", "Continuer la réservation", "متابعة الحجز"])}
                  <ArrowRight size={16} />
                </Link>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

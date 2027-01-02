import { convertTndEstimate } from "@/lib/currency";
import { useHotel } from "./context";

/** Prices in the currency the guest picked. TND stays the price the hotel charges. */
export function useMoney() {
  const { currency, eurRate, language } = useHotel();
  const euro = currency === "EUR" && eurRate !== null;
  const format = (tnd: number) => {
    const eur = euro ? convertTndEstimate(tnd, eurRate) : null;
    if (eur === null) return `${tnd.toFixed(3)} TND`;
    return new Intl.NumberFormat(language, { style: "currency", currency: "EUR" }).format(eur);
  };
  return { format, euro, unit: euro ? "EUR" : "TND" };
}

export function RateNote() {
  const { t, eurAutomatic } = useHotel();
  const { euro } = useMoney();
  if (!euro) return null;
  return (
    <p className="text-xs text-muted-foreground">
      {t([
        "Euro amounts are approximate. The hotel’s prices are in TND. ",
        "Montants en euros approximatifs. Les tarifs de l’hôtel sont en TND. ",
        "المبالغ باليورو تقريبية. أسعار الفندق بالدينار التونسي. ",
      ])}
      {eurAutomatic && (
        <a
          className="underline"
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Rates By Exchange Rate API
        </a>
      )}
    </p>
  );
}

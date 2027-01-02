import { useMemo } from "react";
import {
  countryOptions,
  dialCode,
  examplePhone,
  formatPhone,
  isCountry,
  type CountryCode,
} from "@/lib/countries";
import { useHotel } from "./context";

export function CountryAndPhone(props: {
  country: CountryCode | "";
  phone: string;
  onCountry: (value: CountryCode | "") => void;
  onPhone: (value: string) => void;
}) {
  const { t, language } = useHotel();
  const options = useMemo(() => countryOptions(language), [language]);
  const { country, phone } = props;
  return (
    <>
      <label>
        {t(["Country of residence", "Pays de résidence", "بلد الإقامة"])}
        <select
          aria-label="Country of residence"
          required
          autoComplete="country"
          value={country}
          onChange={(event) => {
            const code = isCountry(event.target.value) ? event.target.value : "";
            props.onCountry(code);
            // Reformat what was typed for the new country.
            if (code) props.onPhone(formatPhone(phone.replace(/\D/g, ""), code));
          }}
        >
          <option value="">{t(["Choose a country", "Choisissez un pays", "اختاروا البلد"])}</option>
          {options.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t(["Phone number", "Numéro de téléphone", "رقم الهاتف"])}
        <span className="phone-field" dir="ltr">
          <span>{country ? dialCode(country) : "+…"}</span>
          <input
            aria-label="Phone"
            required
            type="tel"
            autoComplete="tel-national"
            disabled={!country}
            placeholder={country ? examplePhone(country) : ""}
            value={phone}
            maxLength={30}
            onChange={(event) => {
              const value = event.target.value;
              // Leave deletions alone, or the formatter puts the removed bracket back.
              props.onPhone(
                country && value.length > phone.length ? formatPhone(value, country) : value,
              );
            }}
          />
        </span>
      </label>
    </>
  );
}

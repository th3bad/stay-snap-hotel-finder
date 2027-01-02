/** Countries, dialling codes and phone formats for the booking form. */
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";

export type { CountryCode };

export const isCountry = (code: string): code is CountryCode =>
  (getCountries() as string[]).includes(code);

export const countryName = (code: CountryCode, language = "en") =>
  new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code;

export function countryOptions(language: string) {
  return getCountries()
    .map((code) => ({ code, name: countryName(code, language) }))
    .sort((a, b) => a.name.localeCompare(b.name, language));
}

export const dialCode = (code: CountryCode) => `+${getCountryCallingCode(code)}`;

export const examplePhone = (code: CountryCode) =>
  getExampleNumber(code, examples)?.formatNational() ?? "";

export const formatPhone = (value: string, code: CountryCode) => new AsYouType(code).input(value);

/** The number in international form, or null if it is not a valid number for that country. */
export function fullPhone(value: string, code: CountryCode) {
  const phone = parsePhoneNumberFromString(value, code);
  return phone?.isValid() && phone.countryCallingCode === getCountryCallingCode(code)
    ? phone.formatInternational()
    : null;
}

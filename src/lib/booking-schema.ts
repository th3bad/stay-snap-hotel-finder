import { z } from 'zod';
import { boardPlans } from './occupancy-pricing';
import { countryName, fullPhone, isCountry } from './countries';
export const rateCurrency = 'TND' as const;
export function nightsBetween(arrival: string, departure: string) {
  return Math.round((Date.parse(`${departure}T00:00:00Z`) - Date.parse(`${arrival}T00:00:00Z`)) / 86400000);
}
export function adultPersonNights(arrival: string, departure: string, adults: number) {
  return Math.max(0, nightsBetween(arrival, departure)) * adults;
}
export function euroEstimate(tnd: number, tndPerEuro: number | null) {
  return tndPerEuro !== null && tndPerEuro > 0 ? tnd / tndPerEuro : null;
}
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => Number.isFinite(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0,10) === value, 'Invalid date');
const common = {
 id: z.string().uuid(), guest_name: z.string().trim().min(1).max(100),
 email: z.email().max(255).transform(s => s.toLowerCase().trim()),
 language: z.enum(['en','fr','ar']), consent: z.literal(true),
 website: z.string().max(0).default(''),
};
export const bookingSchema = z.object({
 ...common, arrival: date, departure: date, adults: z.number().int().min(1).max(20),
 child_ages: z.array(z.number().int().min(0).max(17)).max(20),
 room_preference: z.string().trim().max(200), board_preference: z.enum(boardPlans),
 extras: z.string().trim().max(2000),
 other_adults: z.array(z.string().trim().min(2).max(100)).max(19).default([]), promo_code: z.string().trim().max(50),
 phone: z.string().trim().max(50), country: z.string().refine(isCountry, 'Country required'),
 display_currency: z.enum(['TND','EUR']),
}).refine(d => d.arrival >= new Date().toISOString().slice(0,10), {path:['arrival'], message:'Arrival must not be in the past'})
.refine(d => nightsBetween(d.arrival,d.departure) > 0, {path:['departure'],message:'Departure must be after arrival'})
.refine(d => d.other_adults.length === d.adults - 1, {path:['other_adults'],message:'Name every adult'})
.refine(d => isCountry(d.country) && fullPhone(d.phone,d.country) !== null, {path:['phone'],message:'Phone number does not match the country'})
// Staff read the country by name; the browser sends its code.
.transform(d => isCountry(d.country) ? {...d, country: countryName(d.country), phone: fullPhone(d.phone,d.country) ?? d.phone} : d);
export const contactSchema = z.object({...common,kind:z.enum(['hotel','spa','event']),message:z.string().trim().min(1).max(2000)});
export type BookingInput = z.input<typeof bookingSchema>;

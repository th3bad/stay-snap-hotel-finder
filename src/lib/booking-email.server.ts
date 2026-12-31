import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { bookingEmail, type EmailBooking } from "./booking-email";
import { sendEmail } from "./email.server";
import { stayEstimate, type Board, type Season } from "./seasonal-pricing";

// The public form can name any recipient, so cap what it can send from the hotel's mailbox.
const HOURLY_LIMIT = 30;

export type BookingRow = {
  id: string;
  arrival: string;
  departure: string;
  adults: number;
  child_ages: number[];
  room_preference: string;
  board_preference: string;
  guest_name: string;
  email: string;
  phone: string;
  language: string;
};

export async function toEmailBooking(row: BookingRow, reference: string): Promise<EmailBooking> {
  const language = row.language === "fr" || row.language === "ar" ? row.language : "en";
  const { data: room } = await supabaseAdmin
    .from("room_types")
    .select("name_en,name_fr,name_ar")
    .eq("id", row.room_preference)
    .maybeSingle();
  return {
    reference,
    language,
    guestName: row.guest_name,
    arrival: row.arrival,
    departure: row.departure,
    adults: row.adults,
    childAges: row.child_ages,
    roomName: room?.[`name_${language}`] ?? row.room_preference,
    board: row.board_preference,
    email: row.email,
    phone: row.phone,
  };
}

async function estimate(row: BookingRow): Promise<number | null> {
  const { data } = await supabaseAdmin.from("seasonal_rates").select("*").eq("active", true);
  const seasons: Season[] = (data ?? []).map((rate) => ({
    id: rate.id,
    from: rate.starts_on,
    to: rate.ends_on,
    dp: rate.dp === null ? null : Number(rate.dp),
    ais: Number(rate.ais),
    single: Number(rate.single_supplement),
    sea: Number(rate.sea_supplement),
    family: Number(rate.family_supplement),
    junior: Number(rate.junior_supplement),
    minimum: rate.minimum_nights,
  }));
  const result = stayEstimate(
    row.arrival,
    row.departure,
    row.adults,
    row.child_ages.length,
    row.room_preference,
    row.board_preference as Board,
    seasons,
  );
  return result && "total" in result ? result.total : null;
}

export async function emailBooking(row: BookingRow, reference: string) {
  const { count } = await supabaseAdmin
    .from("booking_requests")
    .select("id", { count: "exact", head: true })
    .gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) > HOURLY_LIMIT) return false;
  const message = bookingEmail(await toEmailBooking(row, reference), {
    confirmed: false,
    totalTnd: await estimate(row),
  });
  return sendEmail(row.email, message.subject, message.html);
}

// Settings and payments are kept as entries in the admin activity log, so no database
// schema change is needed. Only administrators can write there (row-level security).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { defaultSettings, parseSettings, type HotelSettings } from "./settings";
import type { Payment } from "./accounting";

type Client = SupabaseClient<Database>;

async function serviceClient(): Promise<Client> {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

/** Latest saved version. Throws if it cannot be read, so closed dates are never ignored. */
export async function loadSettings(client?: Client): Promise<HotelSettings> {
  const { data, error } = await (client ?? (await serviceClient()))
    .from("admin_activity")
    .select("summary")
    .eq("action", "settings_saved")
    .eq("entity_type", "hotel_settings")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? parseSettings(data.summary) : defaultSettings;
}

export async function loadPayments(client: Client): Promise<Payment[]> {
  const rows = [];
  // The API returns at most 1000 rows at a time.
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from("admin_activity")
      .select("id,action,entity_id,summary,created_at")
      .in("action", ["payment", "payment_void"])
      .order("created_at", { ascending: false })
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  const voided = new Set(rows.filter((r) => r.action === "payment_void").map((r) => r.entity_id));
  return rows
    .filter((r) => r.action === "payment")
    .map((r) => {
      const s = r.summary as { amount: number; method: string; paidOn: string; note: string };
      return {
        id: r.id,
        bookingId: r.entity_id,
        createdAt: r.created_at,
        paidOn: s.paidOn,
        amount: Number(s.amount),
        method: s.method,
        note: s.note,
        voided: voided.has(r.id),
      };
    });
}

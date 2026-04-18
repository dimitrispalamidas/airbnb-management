import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Booking, LocalizedText } from "@/lib/supabase/types";

export type BookingWithProperty = Booking & {
  property: { id: string; slug: string; name: LocalizedText } | null;
};

export type BookingFilter = "all" | "upcoming" | "past" | "pending";

export async function listBookings(
  filter: BookingFilter = "upcoming",
): Promise<BookingWithProperty[]> {
  const supabase = await createSupabaseServerClient();
  const today = new Date().toISOString().slice(0, 10);
  let q = supabase
    .from("bookings")
    .select("*, property:properties(id, slug, name)")
    .order("check_in", { ascending: filter === "past" ? false : true })
    .limit(200);

  if (filter === "upcoming") q = q.gte("check_out", today).neq("status", "cancelled");
  if (filter === "past") q = q.lt("check_out", today);
  if (filter === "pending") q = q.eq("status", "pending");

  const { data } = await q;
  return ((data ?? []) as unknown as BookingWithProperty[]).map((row) => ({
    ...row,
    property: Array.isArray(row.property) ? row.property[0] : row.property,
  }));
}

export async function getBookingById(
  id: string,
): Promise<BookingWithProperty | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, property:properties(id, slug, name)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as BookingWithProperty;
  return {
    ...row,
    property: Array.isArray(row.property) ? row.property[0] : row.property,
  };
}

export async function listBookingProperties(): Promise<
  Array<{ id: string; name: LocalizedText; base_price_eur: number; cleaning_fee_eur: number }>
> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("properties")
    .select("id, name, base_price_eur, cleaning_fee_eur")
    .neq("status", "draft")
    .order("created_at", { ascending: false });
  return (data ?? []).map((p) => ({
    id: p.id as string,
    name: p.name as LocalizedText,
    base_price_eur: Number(p.base_price_eur ?? 0),
    cleaning_fee_eur: Number(p.cleaning_fee_eur ?? 0),
  }));
}

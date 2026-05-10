import "server-only";

import { addMonths, endOfMonth, format, startOfMonth } from "date-fns";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AvailabilitySource,
  BookingStatus,
  LocalizedText,
} from "@/lib/supabase/types";

export type CalendarProperty = {
  id: string;
  slug: string;
  name: LocalizedText;
};

export type CalendarBooking = {
  id: string;
  property_id: string;
  guest_name: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  total_eur: number;
  channel: string | null;
};

export type CalendarBlock = {
  id: string;
  property_id: string;
  source: AvailabilitySource;
  start_date: string;
  end_date: string;
  summary: string | null;
};

export type CalendarData = {
  monthStart: string;
  monthEnd: string;
  properties: CalendarProperty[];
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
};

export async function getCalendarMonth(
  monthIso: string,
): Promise<CalendarData> {
  const date = parseMonth(monthIso);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const startStr = format(monthStart, "yyyy-MM-dd");
  const endStr = format(monthEnd, "yyyy-MM-dd");

  const supabase = await createSupabaseServerClient();

  const [{ data: propRows }, { data: bookingRows }, { data: blockRows }] =
    await Promise.all([
      supabase
        .from("properties")
        .select("id, slug, name")
        .neq("status", "draft")
        .order("created_at", { ascending: true }),
      supabase
        .from("bookings")
        .select("id, property_id, guest_name, status, check_in, check_out, total_eur, channel")
        .lte("check_in", endStr)
        .gte("check_out", startStr)
        .neq("status", "cancelled"),
      supabase
        .from("availability_blocks")
        .select("id, property_id, source, start_date, end_date, summary")
        .lte("start_date", endStr)
        .gte("end_date", startStr),
    ]);

  return {
    monthStart: startStr,
    monthEnd: endStr,
    properties: ((propRows ?? []) as unknown as CalendarProperty[]) ?? [],
    bookings: ((bookingRows ?? []) as unknown as CalendarBooking[]) ?? [],
    blocks: ((blockRows ?? []) as unknown as CalendarBlock[]) ?? [],
  };
}

export function parseMonth(value: string | undefined | null): Date {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return startOfMonth(new Date());
  }
  const [y, m] = value.split("-").map((n) => parseInt(n, 10));
  return new Date(Date.UTC(y, m - 1, 1));
}

export function shiftMonthIso(monthIso: string, by: number): string {
  return format(addMonths(parseMonth(monthIso), by), "yyyy-MM");
}

import "server-only";

import { cache } from "react";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type DashboardKpis = {
  activeProperties: number;
  occupancyPct: number;
  revenueMtdEur: number;
  pendingTasks: number;
  newInquiries: number;
  upcomingCheckIns: Array<{
    id: string;
    guest_name: string;
    check_in: string;
    check_out: string;
    nights: number;
    total_eur: number;
    property: { id: string; slug: string; name: { el: string; en: string } } | null;
  }>;
  upcomingCheckOuts: Array<{
    id: string;
    guest_name: string;
    check_out: string;
    property: { id: string; slug: string; name: { el: string; en: string } } | null;
  }>;
};

export const getDashboardKpis = cache(async (): Promise<DashboardKpis> => {
  const supabase = await createSupabaseServerClient();
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const horizon = addDays(today, 14);

  const [
    propertiesRes,
    activeBookingsRes,
    monthBookingsRes,
    tasksRes,
    inquiriesRes,
    checkInsRes,
    checkOutsRes,
  ] = await Promise.all([
    supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("bookings")
      .select("nights, check_in, check_out")
      .eq("status", "confirmed")
      .gte("check_out", format(startOfMonth, "yyyy-MM-dd"))
      .lte("check_in", format(endOfMonth, "yyyy-MM-dd")),
    supabase
      .from("bookings")
      .select("total_eur, status")
      .in("status", ["confirmed", "completed"])
      .gte("check_in", format(startOfMonth, "yyyy-MM-dd"))
      .lte("check_in", format(endOfMonth, "yyyy-MM-dd")),
    supabase
      .from("cleaning_tasks")
      .select("id", { count: "exact", head: true })
      .in("status", ["scheduled", "in_progress"]),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("bookings")
      .select(
        "id, guest_name, check_in, check_out, nights, total_eur, property:properties(id, slug, name)",
      )
      .in("status", ["confirmed", "pending"])
      .gte("check_in", format(today, "yyyy-MM-dd"))
      .lte("check_in", format(horizon, "yyyy-MM-dd"))
      .order("check_in", { ascending: true })
      .limit(8),
    supabase
      .from("bookings")
      .select(
        "id, guest_name, check_out, property:properties(id, slug, name)",
      )
      .in("status", ["confirmed"])
      .gte("check_out", format(today, "yyyy-MM-dd"))
      .lte("check_out", format(horizon, "yyyy-MM-dd"))
      .order("check_out", { ascending: true })
      .limit(8),
  ]);

  const activeProperties = propertiesRes.count ?? 0;

  const daysInMonth = differenceInCalendarDays(endOfMonth, startOfMonth) + 1;
  const totalCapacity = activeProperties * daysInMonth;
  const occupiedNights = (activeBookingsRes.data ?? []).reduce(
    (acc: number, row) => acc + (row.nights ?? 0),
    0,
  );
  const occupancyPct =
    totalCapacity > 0 ? Math.round((occupiedNights / totalCapacity) * 100) : 0;

  const revenueMtdEur = (monthBookingsRes.data ?? []).reduce(
    (acc: number, row) => acc + Number(row.total_eur ?? 0),
    0,
  );

  type CheckIn = DashboardKpis["upcomingCheckIns"][number];
  type CheckOut = DashboardKpis["upcomingCheckOuts"][number];

  return {
    activeProperties,
    occupancyPct,
    revenueMtdEur,
    pendingTasks: tasksRes.count ?? 0,
    newInquiries: inquiriesRes.count ?? 0,
    upcomingCheckIns: ((checkInsRes.data ?? []) as unknown as CheckIn[]).map(
      (b) => ({
        ...b,
        property: Array.isArray(b.property) ? b.property[0] : b.property,
      }),
    ),
    upcomingCheckOuts: ((checkOutsRes.data ?? []) as unknown as CheckOut[]).map(
      (b) => ({
        ...b,
        property: Array.isArray(b.property) ? b.property[0] : b.property,
      }),
    ),
  };
});

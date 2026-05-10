import type { Metadata } from "next";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { el } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { requireRole } from "@/lib/auth";
import {
  getCalendarMonth,
  parseMonth,
  shiftMonthIso,
} from "@/lib/queries/admin-calendar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { CalendarGrid } from "@/components/admin/calendar-grid";
import { BlockDatesDialog } from "@/components/admin/block-dates-dialog";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.calendar };
export const dynamic = "force-dynamic";

const LEGEND: { label: string; className: string }[] = [
  {
    label: AD.calendar.legendConfirmed,
    className: "bg-[#dcfce7] ring-1 ring-inset ring-[#86efac]/40",
  },
  { label: AD.calendar.legendPending, className: "bg-amber-500" },
  { label: AD.calendar.legendAirbnb, className: "bg-rose-500" },
  { label: AD.calendar.legendBooking, className: "bg-sky-600" },
  { label: AD.calendar.legendManual, className: "bg-amber-500" },
  { label: AD.calendar.legendCleaning, className: "bg-violet-500" },
];

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requireRole("staff");
  const params = await searchParams;
  const monthIso = format(parseMonth(params.month), "yyyy-MM");
  const data = await getCalendarMonth(monthIso);

  const prevMonth = shiftMonthIso(monthIso, -1);
  const nextMonth = shiftMonthIso(monthIso, 1);
  const monthLabel = format(parseISO(`${monthIso}-01`), "MMMM yyyy", {
    locale: el,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        kicker={AD.kickers.operations}
        title={AD.calendar.title}
        description={AD.calendar.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <BlockDatesDialog properties={data.properties} />
            <Button asChild size="sm" variant="cta">
              <Link href="/admin/bookings/new">
                <Plus className="h-4 w-4" />
                {AD.calendar.newBooking}
              </Link>
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/calendar?month=${prevMonth}`} aria-label={AD.calendar.prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </Button>
          <span className="min-w-32 text-center font-serif text-lg font-bold tracking-tight text-foreground">
            {monthLabel}
          </span>
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/calendar?month=${nextMonth}`} aria-label={AD.calendar.nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <Link href="/admin/calendar">{AD.calendar.today}</Link>
          </Button>
        </div>
        <ul className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
          {LEGEND.map((l) => (
            <li key={l.label} className="flex items-center gap-1.5">
              <span
                className={`inline-block h-2.5 w-2.5 rounded-sm ${l.className}`}
              />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <CalendarGrid
        monthIso={monthIso}
        properties={data.properties}
        bookings={data.bookings}
        blocks={data.blocks}
      />
    </div>
  );
}

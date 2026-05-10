import type { CSSProperties } from "react";
import Link from "next/link";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isWeekend,
  parseISO,
  startOfMonth,
} from "date-fns";
import { cn } from "@/lib/utils";
import type {
  CalendarBlock,
  CalendarBooking,
  CalendarProperty,
} from "@/lib/queries/admin-calendar";
import { AD } from "@/lib/admin/strings";

/** Bar + text: mint #DCFCE7 for “positive / confirmed” per brand. */
const BAR: Record<string, { bar: string; text: string }> = {
  source_airbnb: { bar: "bg-rose-500/90", text: "text-white" },
  source_booking: { bar: "bg-sky-600/90", text: "text-white" },
  source_direct: {
    bar: "bg-[#dcfce7] ring-1 ring-inset ring-[#86efac]/50",
    text: "text-[#14532d]",
  },
  source_manual: { bar: "bg-amber-500/90", text: "text-white" },
  source_cleaning: { bar: "bg-violet-500/90", text: "text-white" },
  status_pending: { bar: "bg-amber-500/90", text: "text-white" },
  status_confirmed: {
    bar: "bg-[#dcfce7] ring-1 ring-inset ring-[#86efac]/50",
    text: "text-[#14532d]",
  },
  status_completed: { bar: "bg-slate-500/90", text: "text-white" },
  fallback: { bar: "bg-primary/90", text: "text-primary-foreground" },
};

function sourceBar(source: string) {
  const k = `source_${source}` as keyof typeof BAR;
  return BAR[k] ?? BAR.fallback;
}

function statusBar(status: string) {
  const k = `status_${status}` as keyof typeof BAR;
  return BAR[k] ?? BAR.fallback;
}

type Segment = {
  key: string;
  href?: string;
  label: string;
  start: number;
  span: number;
  barClass: string;
  textClass: string;
  title: string;
};

export function CalendarGrid({
  monthIso,
  properties,
  bookings,
  blocks,
}: {
  monthIso: string;
  properties: CalendarProperty[];
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
}) {
  const monthDate = parseISO(`${monthIso}-01`);
  const days = eachDayOfInterval({
    start: startOfMonth(monthDate),
    end: endOfMonth(monthDate),
  });
  const totalDays = days.length;
  const today = new Date();

  if (properties.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/80 bg-white px-6 py-16 text-center text-sm text-muted-foreground shadow-sm">
        {AD.calendar.emptyProperties}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/80 bg-white shadow-sm">
      <div
        className="grid min-w-[900px]"
        style={{ gridTemplateColumns: `220px repeat(${totalDays}, minmax(34px, 1fr))` }}
      >
        <div className="sticky left-0 z-10 border-b border-r border-border/80 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {AD.calendar.colProperty}
        </div>
        {days.map((d) => {
          const isToday = isSameDay(d, today);
          return (
            <div
              key={d.toISOString()}
              className={cn(
                "border-b border-r border-border/80 px-1 py-2 text-center text-[10px] font-semibold",
                isWeekend(d)
                  ? "bg-[var(--color-tint-warm)] text-muted-foreground"
                  : "text-muted-foreground",
                isToday &&
                  "bg-[var(--color-accent-soft)] text-foreground ring-1 ring-inset ring-primary/10",
              )}
            >
              <div>{format(d, "EEEEE")}</div>
              <div className="text-foreground">{format(d, "d")}</div>
            </div>
          );
        })}

        {properties.map((property) => {
          const propBookings = bookings.filter(
            (b) => b.property_id === property.id,
          );
          // Direct bookings also insert `availability_blocks` (iCal + public calendar).
          // Those rows mirror `bookings` and would paint a second identical bar —
          // keep blocks for external channels only when we merge here.
          const propBlocks = blocks.filter((b) => {
            if (b.property_id !== property.id) return false;
            if (b.source !== "direct") return true;
            const shadowedByBooking = propBookings.some(
              (bk) =>
                bk.check_in === b.start_date && bk.check_out === b.end_date,
            );
            return !shadowedByBooking;
          });
          const segments: Segment[] = [
            ...propBookings.map((b): Segment => {
              const start = clampDay(b.check_in, days);
              const end = clampDay(b.check_out, days, true);
              // Use channel color if available, fall back to status color
              const s = b.channel ? sourceBar(b.channel) : statusBar(b.status);
              return {
                key: `b-${b.id}`,
                href: `/admin/bookings/${b.id}`,
                label: b.guest_name,
                start,
                span: Math.max(1, end - start),
                barClass: s.bar,
                textClass: s.text,
                title: `${b.guest_name} · ${b.status} · ${format(parseISO(b.check_in), "d MMM")}–${format(parseISO(b.check_out), "d MMM")}`,
              };
            }),
            ...propBlocks.map((blk): Segment => {
              const start = clampDay(blk.start_date, days);
              const end = clampDay(blk.end_date, days, true);
              const s = sourceBar(blk.source);
              return {
                key: `x-${blk.id}`,
                label: blk.summary ?? blk.source,
                start,
                span: Math.max(1, end - start),
                barClass: s.bar,
                textClass: s.text,
                title: `${blk.source}${blk.summary ? ` · ${blk.summary}` : ""} · ${format(parseISO(blk.start_date), "d MMM")}–${format(parseISO(blk.end_date), "d MMM")}`,
              };
            }),
          ].sort((a, b) => a.start - b.start);

          const lanes = packIntoLanes(segments);
          // Lane stack: bars start at top 8px, 22px tall, 26px per lane; +16px bottom padding.
          const calendarBodyHeight = Math.max(1, lanes.length) * 26 + 16;
          // Property column needs title + slug (~52px) + padding; calendar-only rows were ~42px and clipped text.
          const rowHeight = Math.max(76, calendarBodyHeight);

          return (
            <div
              key={property.id}
              className="contents"
              style={{ gridTemplateColumns: `220px repeat(${totalDays}, minmax(34px, 1fr))` }}
            >
              <div
                className="sticky left-0 z-10 flex min-h-[76px] flex-col justify-center gap-1 border-b border-r border-border/80 bg-white px-4 py-2.5 leading-normal"
                style={{ minHeight: rowHeight, height: rowHeight }}
              >
                <Link
                  href={`/admin/properties/${property.id}`}
                  className="line-clamp-1 text-sm font-semibold leading-snug text-foreground hover:text-primary"
                >
                  {property.name?.en ?? property.name?.el ?? property.slug}
                </Link>
                <p className="truncate text-[10px] uppercase leading-normal tracking-wider text-muted-foreground">
                  /{property.slug}
                </p>
              </div>
                <div
                className="relative border-b border-border/60"
                style={{
                  gridColumn: `2 / span ${totalDays}`,
                  height: rowHeight,
                }}
              >
                <div
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${totalDays}, minmax(34px, 1fr))`,
                  }}
                  aria-hidden
                >
                  {days.map((d) => (
                    <div
                      key={d.toISOString()}
                      className={cn(
                        "border-r border-border/40",
                        isWeekend(d) && "bg-[var(--color-tint-warm)]/50",
                        isSameDay(d, today) && "bg-[var(--color-accent-soft)]/80",
                      )}
                    />
                  ))}
                </div>
                {lanes.map((lane, laneIdx) =>
                  lane.map((seg) => (
                    <SegmentBar
                      key={seg.key}
                      seg={seg}
                      totalDays={totalDays}
                      lane={laneIdx}
                    />
                  )),
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SegmentBar({
  seg,
  totalDays,
  lane,
}: {
  seg: Segment;
  totalDays: number;
  lane: number;
}) {
  const left = (seg.start / totalDays) * 100;
  const width = (seg.span / totalDays) * 100;
  const className = cn(
    "absolute flex items-center overflow-hidden rounded-md px-2 text-[11px] font-semibold shadow-sm",
    seg.barClass,
    seg.textClass,
  );
  const style: CSSProperties = {
    left: `${left}%`,
    width: `calc(${width}% - 2px)`,
    top: lane * 26 + 8,
    height: 22,
  };
  if (seg.href) {
    return (
      <Link href={seg.href} className={className} style={style} title={seg.title}>
        <span className="truncate">{seg.label}</span>
      </Link>
    );
  }
  return (
    <div className={className} style={style} title={seg.title}>
      <span className="truncate">{seg.label}</span>
    </div>
  );
}

function clampDay(iso: string, days: Date[], exclusive = false): number {
  const target = parseISO(iso).getTime();
  for (let i = 0; i < days.length; i += 1) {
    const day = days[i].getTime();
    if (target <= day) return i;
  }
  return exclusive ? days.length : days.length - 1;
}

function packIntoLanes(segments: Segment[]): Segment[][] {
  const lanes: Segment[][] = [];
  for (const seg of segments) {
    let placed = false;
    for (const lane of lanes) {
      const last = lane[lane.length - 1];
      if (last.start + last.span <= seg.start) {
        lane.push(seg);
        placed = true;
        break;
      }
    }
    if (!placed) lanes.push([seg]);
  }
  return lanes;
}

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

const SOURCE_COLOR: Record<string, string> = {
  airbnb: "bg-rose-500/85",
  booking: "bg-sky-500/85",
  direct: "bg-emerald-500/85",
  manual: "bg-amber-500/85",
  cleaning: "bg-purple-500/85",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-500/85",
  confirmed: "bg-emerald-500/85",
  completed: "bg-slate-500/85",
};

type Segment = {
  key: string;
  href?: string;
  label: string;
  start: number;
  span: number;
  color: string;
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
      <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-16 text-center text-sm text-[var(--color-admin-muted-foreground)]">
        {AD.calendar.emptyProperties}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
      <div
        className="grid min-w-[900px]"
        style={{ gridTemplateColumns: `220px repeat(${totalDays}, minmax(34px, 1fr))` }}
      >
        <div className="sticky left-0 z-10 border-b border-r border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-4 py-3 text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
          {AD.calendar.colProperty}
        </div>
        {days.map((d) => {
          const isToday = isSameDay(d, today);
          return (
            <div
              key={d.toISOString()}
              className={cn(
                "border-b border-r border-[var(--color-admin-border)] px-1 py-2 text-center text-[10px] font-medium",
                isWeekend(d)
                  ? "bg-[var(--color-admin-bg)] text-[var(--color-admin-muted-foreground)]"
                  : "text-[var(--color-admin-muted-foreground)]",
                isToday && "bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]",
              )}
            >
              <div>{format(d, "EEEEE")}</div>
              <div className="text-[var(--color-admin-foreground)]">
                {format(d, "d")}
              </div>
            </div>
          );
        })}

        {properties.map((property) => {
          const propBookings = bookings.filter(
            (b) => b.property_id === property.id,
          );
          const propBlocks = blocks.filter(
            (b) => b.property_id === property.id,
          );
          const segments: Segment[] = [
            ...propBookings.map((b): Segment => {
              const start = clampDay(b.check_in, days);
              const end = clampDay(b.check_out, days, true);
              return {
                key: `b-${b.id}`,
                href: `/admin/bookings/${b.id}`,
                label: b.guest_name,
                start,
                span: Math.max(1, end - start),
                color:
                  STATUS_COLOR[b.status] ??
                  "bg-[var(--color-admin-accent)]/85",
                title: `${b.guest_name} · ${b.status} · ${format(parseISO(b.check_in), "d MMM")}–${format(parseISO(b.check_out), "d MMM")}`,
              };
            }),
            ...propBlocks.map((blk): Segment => {
              const start = clampDay(blk.start_date, days);
              const end = clampDay(blk.end_date, days, true);
              return {
                key: `x-${blk.id}`,
                label: blk.summary ?? blk.source,
                start,
                span: Math.max(1, end - start),
                color: SOURCE_COLOR[blk.source] ?? "bg-slate-500/85",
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
                className="sticky left-0 z-10 flex min-h-[76px] flex-col justify-center gap-1 border-b border-r border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-4 py-2.5 leading-normal"
                style={{ minHeight: rowHeight, height: rowHeight }}
              >
                <Link
                  href={`/admin/properties/${property.id}`}
                  className="line-clamp-1 text-sm font-medium leading-snug text-[var(--color-admin-foreground)] hover:text-[var(--color-admin-accent)]"
                >
                  {property.name?.en ?? property.name?.el ?? property.slug}
                </Link>
                <p className="truncate text-[10px] uppercase leading-normal tracking-wider text-[var(--color-admin-muted-foreground)]">
                  /{property.slug}
                </p>
              </div>
              <div
                className="relative border-b border-[var(--color-admin-border)]"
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
                        "border-r border-[var(--color-admin-border)]/60",
                        isWeekend(d) && "bg-[var(--color-admin-bg)]/40",
                        isSameDay(d, today) &&
                          "bg-[var(--color-admin-accent)]/10",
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
    "absolute flex items-center overflow-hidden rounded-md px-2 text-[11px] font-medium text-white shadow-sm",
    seg.color,
  );
  const style: React.CSSProperties = {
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

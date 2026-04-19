"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { format, isBefore, startOfDay, startOfToday } from "date-fns";
import { el as elLocale, enUS } from "date-fns/locale";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarRange, MapPin, Search, Users } from "lucide-react";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";

type Panel = "city" | "dates" | "guests" | null;

type Props = {
  cities: string[];
};

const GUESTS = [1, 2, 4, 6, 8] as const;

const iso = (d: Date) => format(d, "yyyy-MM-dd");

export function BookingHeroSearch({ cities }: Props) {
  const t = useTranslations("properties");
  const tFilters = useTranslations("properties.filters");
  const locale = useLocale() as Locale;
  const dfnsLocale = locale === "el" ? elLocale : enUS;
  const router = useRouter();
  const todayStart = startOfToday();

  const [panel, setPanel] = React.useState<Panel>(null);
  const [city, setCity] = React.useState<string | null>(null);
  const [range, setRange] = React.useState<DateRange | undefined>(undefined);
  const [minGuests, setMinGuests] = React.useState<number | null>(null);

  const openCity = panel === "city";
  const openDates = panel === "dates";
  const openGuests = panel === "guests";

  const setOpen =
    (next: Exclude<Panel, null>) => (o: boolean) =>
      setPanel(o ? next : null);

  const cityLabel = city ?? t("heroSearchCity");
  const guestsLabel =
    minGuests != null ? `${minGuests}+` : t("heroSearchGuests");

  const dateLabel = React.useMemo(() => {
    if (!range?.from) return t("heroSearchDates");
    const a = format(range.from, "d MMM", { locale: dfnsLocale });
    if (!range.to) return a;
    const b = format(range.to, "d MMM yyyy", { locale: dfnsLocale });
    return `${a} – ${b}`;
  }, [range, dfnsLocale, t]);

  const runSearch = () => {
    const q = new URLSearchParams();
    if (city) q.set("city", city);
    if (minGuests != null) q.set("guests", String(minGuests));
    if (range?.from && range?.to) {
      q.set("check_in", iso(range.from));
      q.set("check_out", iso(range.to));
    }
    const s = q.toString();
    router.push(s ? `/properties?${s}` : "/properties");
    setPanel(null);
  };

  const triggerClass =
    "flex min-h-[3rem] w-full min-w-0 items-center gap-2.5 rounded-xl bg-black/20 px-3 py-3 text-left text-sm text-white/95 transition hover:bg-black/30";

  return (
    <div className="mt-10 flex max-w-3xl flex-col gap-2 rounded-2xl border border-white/25 bg-white/12 p-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md md:flex-row md:items-stretch">
      <div className="grid flex-1 gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3">
        <Popover open={openCity} onOpenChange={setOpen("city")}>
          <PopoverTrigger asChild>
            <button type="button" className={triggerClass}>
              <MapPin
                className="h-4 w-4 shrink-0 text-white/70"
                aria-hidden
              />
              <span
                className={cn(
                  "truncate",
                  city ? "text-white" : "text-white/55",
                )}
              >
                {cityLabel}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[min(100vw-2rem,320px)] p-2"
            align="start"
          >
            <p className="kicker mb-2 px-1">{tFilters("city")}</p>
            <div className="flex max-h-[min(50vh,280px)] flex-col gap-1 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  setCity(null);
                  setOpen("city")(false);
                }}
                className={cn(
                  "rounded-xl px-3 py-2 text-left text-sm transition hover:bg-[var(--color-muted)]",
                  !city && "bg-[var(--color-muted)] font-medium",
                )}
              >
                {tFilters("all")}
              </button>
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    setOpen("city")(false);
                  }}
                  className={cn(
                    "rounded-xl px-3 py-2 text-left text-sm transition hover:bg-[var(--color-muted)]",
                    city === c && "bg-[var(--color-muted)] font-medium",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Popover open={openDates} onOpenChange={setOpen("dates")}>
          <PopoverTrigger asChild>
            <button type="button" className={triggerClass}>
              <CalendarRange
                className="h-4 w-4 shrink-0 text-white/70"
                aria-hidden
              />
              <span
                className={cn(
                  "truncate",
                  range?.from ? "text-white" : "text-white/55",
                )}
              >
                {dateLabel}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-2"
            align="center"
            side="bottom"
          >
            <DayPicker
              mode="range"
              numberOfMonths={1}
              locale={dfnsLocale}
              weekStartsOn={1}
              selected={range}
              onSelect={setRange}
              disabled={(date) => isBefore(startOfDay(date), todayStart)}
              classNames={{
                root: "rdp-root rdp-aegean text-sm",
                chevron: "fill-[var(--color-muted-foreground)]",
                disabled:
                  "[&_button]:pointer-events-none [&_button]:!text-[var(--color-muted-foreground)]",
                day_button:
                  "h-9 w-9 rounded-full hover:bg-[var(--color-muted)] disabled:pointer-events-none disabled:opacity-40 disabled:line-through disabled:text-[var(--color-muted-foreground)] disabled:hover:bg-transparent aria-disabled:pointer-events-none aria-disabled:opacity-40 aria-disabled:line-through aria-disabled:text-[var(--color-muted-foreground)] aria-disabled:hover:bg-transparent",
                selected:
                  "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)]",
                range_start:
                  "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)] rounded-l-full",
                range_end:
                  "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)] rounded-r-full",
                range_middle:
                  "bg-[var(--color-muted)] !text-[var(--color-foreground)] rounded-none",
                today: "font-semibold text-[var(--color-primary)]",
                caption_label: "font-serif text-base tracking-tight px-1",
                nav_button:
                  "h-7 w-7 rounded-full hover:bg-[var(--color-muted)] inline-flex items-center justify-center",
              }}
            />
            <div className="mt-2 flex justify-end gap-2 border-t border-[var(--color-border)] pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setRange(undefined)}
              >
                {t("heroClearDates")}
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-full"
                onClick={() => setOpen("dates")(false)}
              >
                {t("heroDatesDone")}
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Popover open={openGuests} onOpenChange={setOpen("guests")}>
          <PopoverTrigger asChild>
            <button type="button" className={triggerClass}>
              <Users
                className="h-4 w-4 shrink-0 text-white/70"
                aria-hidden
              />
              <span
                className={cn(
                  "truncate",
                  minGuests != null ? "text-white" : "text-white/55",
                )}
              >
                {guestsLabel}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-[260px] p-3" align="end">
            <p className="kicker mb-2">{tFilters("guests")}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMinGuests(null);
                  setOpen("guests")(false);
                }}
                className={cn(
                  "inline-flex rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  minGuests === null
                    ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                    : "border-[var(--color-border)] hover:bg-[var(--color-muted)]",
                )}
              >
                {tFilters("all")}
              </button>
              {GUESTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setMinGuests(g);
                    setOpen("guests")(false);
                  }}
                  className={cn(
                    "inline-flex rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    minGuests === g
                      ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                      : "border-[var(--color-border)] hover:bg-[var(--color-muted)]",
                  )}
                >
                  {g}+
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <button
        type="button"
        onClick={runSearch}
        className="inline-flex min-h-[3rem] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-accent-foreground)] transition hover:brightness-105"
      >
        <Search className="h-4 w-4" aria-hidden />
        {t("searchCta")}
      </button>
    </div>
  );
}

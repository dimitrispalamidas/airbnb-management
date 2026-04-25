"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  addDays,
  addMonths,
  format,
  isBefore,
  parseISO,
  startOfDay,
  startOfToday,
} from "date-fns";
import { el as elLocale, enUS } from "date-fns/locale";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import {
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrencyEUR } from "@/lib/utils";
import {
  fetchUnavailableRanges,
  quotePublicBooking,
  type QuoteState,
} from "@/app/actions/public-booking";
import type { Locale } from "@/lib/supabase/types";

type Props = {
  propertyId: string;
  basePrice: number;
  cleaningFee: number;
  minNights: number;
  maxGuests: number;
};

const fmt = (date: Date) => format(date, "yyyy-MM-dd");

export function BookingWidget({
  propertyId,
  basePrice,
  cleaningFee,
  minNights,
  maxGuests,
}: Props) {
  const t = useTranslations("booking");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as Locale;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";
  const dfnsLocale = locale === "el" ? elLocale : enUS;

  const [range, setRange] = React.useState<DateRange | undefined>(undefined);
  const [guests, setGuests] = React.useState<number>(2);

  const [quote, setQuote] = React.useState<QuoteState | null>(null);
  const [quoteLoading, setQuoteLoading] = React.useState(false);

  const [disabledDates, setDisabledDates] = React.useState<
    Array<{ from: Date; to: Date }>
  >([]);
  const [calendarLoading, setCalendarLoading] = React.useState(true);

  // Fetch unavailable ranges immediately on mount so the visitor sees
  // the live availability without any extra clicks.
  React.useEffect(() => {
    let cancelled = false;
    const today = startOfToday();
    const horizon = addMonths(today, 12);
    setCalendarLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
    fetchUnavailableRanges({
      property_id: propertyId,
      from: fmt(today),
      to: fmt(horizon),
    })
      .then((ranges) => {
        if (cancelled) return;
        setDisabledDates(
          ranges.map((r) => ({
            from: parseISO(r.start),
            // API end dates are exclusive (check-out day is free for next guest)
            to: addDays(parseISO(r.end), -1),
          })),
        );
      })
      .finally(() => {
        if (!cancelled) setCalendarLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [propertyId]);

  const checkInISO = range?.from ? fmt(range.from) : "";
  const checkOutISO = range?.to ? fmt(range.to) : "";

  // Auto-quote whenever a complete, valid range + guests are picked.
  React.useEffect(() => {
    if (!checkInISO || !checkOutISO || guests < 1) {
      setQuote(null); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    let cancelled = false;
    setQuoteLoading(true);
    const handle = window.setTimeout(async () => {
      try {
        const fd = new FormData();
        fd.set("property_id", propertyId);
        fd.set("check_in", checkInISO);
        fd.set("check_out", checkOutISO);
        fd.set("guests", String(guests));
        const result = await quotePublicBooking(null, fd);
        if (!cancelled) setQuote(result);
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [propertyId, checkInISO, checkOutISO, guests]);

  const reasonLabel = (reason: string, effectiveMinNights?: number) => {
    switch (reason) {
      case "min_nights":
        return `${t("minNights")}: ${effectiveMinNights ?? minNights}`;
      case "max_guests":
        return `${tCommon("guests")} ≤ ${maxGuests}`;
      case "range_invalid":
        return t("selectDates");
      case "unavailable":
        return t("unavailable");
      case "rate_limited":
        return tErrors("rateLimit");
      default:
        return tErrors("generic");
    }
  };

  const onCalendarSelect = (next: DateRange | undefined) => {
    if (!next) {
      setRange(undefined);
      return;
    }
    // If the user picks a new "from" after a complete range, restart selection
    // so pickers feel snappy and intuitive.
    if (range?.from && range?.to && next.from && !next.to) {
      setRange({ from: next.from, to: undefined });
      return;
    }
    setRange(next);
  };

  const isAvailable =
    quote?.ok && quote.available && quote.nights >= minNights;
  const continueHref =
    `/${locale}/book/${propertyId}` +
    `?check_in=${checkInISO}&check_out=${checkOutISO}&guests=${guests}`;

  const todayStart = startOfToday();
  const formatPretty = (d: Date) =>
    new Intl.DateTimeFormat(localeCode, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);

  const hasBookedInView = disabledDates.length > 0;

  return (
    <aside className="sticky top-24 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm">
      <div className="flex items-baseline justify-between">
        <p>
          <span className="font-serif text-3xl tracking-tight">
            {formatCurrencyEUR(basePrice, localeCode)}
          </span>
          <span className="ml-1 text-sm text-[var(--color-muted-foreground)]">
            {tCommon("perNight")}
          </span>
        </p>
        <p className="text-xs text-[var(--color-muted-foreground)]">
          {t("minNights")}: {minNights}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-border)]">
        <div className="bg-[var(--color-card)] p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
            {t("checkIn")}
          </p>
          <p className="mt-1 text-sm">
            {range?.from ? (
              formatPretty(range.from)
            ) : (
              <span className="text-[var(--color-muted-foreground)]">—</span>
            )}
          </p>
        </div>
        <div className="bg-[var(--color-card)] p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
            {t("checkOut")}
          </p>
          <p className="mt-1 text-sm">
            {range?.to ? (
              formatPretty(range.to)
            ) : (
              <span className="text-[var(--color-muted-foreground)]">—</span>
            )}
          </p>
        </div>
        <div className="col-span-2 flex items-center justify-between bg-[var(--color-card)] p-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
              {t("guests")}
            </p>
            <p className="mt-1 text-sm">
              {guests} / {maxGuests}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="-"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              disabled={guests <= 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-muted-foreground)] transition hover:border-[var(--color-foreground)]/40 hover:text-[var(--color-foreground)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="+"
              onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
              disabled={guests >= maxGuests}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-muted-foreground)] transition hover:border-[var(--color-foreground)]/40 hover:text-[var(--color-foreground)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-2">
        {calendarLoading ? (
          <p className="flex items-center justify-center gap-2 py-12 text-xs text-[var(--color-muted-foreground)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {tCommon("loading")}
          </p>
        ) : (
          <>
            <DayPicker
              mode="range"
              numberOfMonths={1}
              locale={dfnsLocale}
              weekStartsOn={1}
              selected={range}
              onSelect={onCalendarSelect}
              startMonth={todayStart}
              disabled={[
                (date) => isBefore(startOfDay(date), todayStart),
                ...disabledDates,
              ]}
              modifiers={{ booked: disabledDates }}
              modifiersClassNames={{
                booked:
                  "!text-[var(--color-muted-foreground)]/60 line-through",
              }}
              classNames={{
                root: "rdp-root rdp-aegean text-sm",
                chevron: "fill-[var(--color-muted-foreground)]",
                disabled:
                  "[&_button]:pointer-events-none [&_button]:!text-[var(--color-muted-foreground)]",
                day_button:
                  "h-9 w-9 rounded-full hover:bg-[var(--color-muted)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through disabled:text-[var(--color-muted-foreground)] disabled:hover:bg-transparent aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:line-through aria-disabled:text-[var(--color-muted-foreground)] aria-disabled:hover:bg-transparent",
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
            <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-2 text-[11px] text-[var(--color-muted-foreground)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                {t("calendarLegendSelected")}
              </span>
              {hasBookedInView ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-muted)] opacity-60" />
                  {t("calendarLegendBooked")}
                </span>
              ) : null}
            </div>
          </>
        )}
      </div>

      <div className="mt-4 min-h-[3rem]">
        {!checkInISO || !checkOutISO ? (
          <p className="rounded-lg bg-[var(--color-muted)]/60 px-3 py-2.5 text-center text-xs text-[var(--color-muted-foreground)]">
            {t("selectDates")}
          </p>
        ) : quoteLoading ? (
          <p className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-muted)]/60 px-3 py-2.5 text-xs text-[var(--color-muted-foreground)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {tCommon("loading")}
          </p>
        ) : quote && !quote.ok ? (
          <div className="rounded-lg border border-[var(--color-danger,rgb(190,18,60))]/30 bg-[var(--color-danger,rgb(190,18,60))]/5 p-3 text-sm">
            <p className="inline-flex items-center gap-2 font-medium text-[var(--color-danger,rgb(190,18,60))]">
              <XCircle className="h-4 w-4" />
              {reasonLabel(quote.reason, quote.effective_min_nights)}
            </p>
            <button
              type="button"
              onClick={() => setRange(undefined)}
              className="mt-1 text-xs text-[var(--color-muted-foreground)] underline-offset-2 hover:underline"
            >
              {t("tryOtherDates")}
            </button>
          </div>
        ) : quote && quote.ok && !isAvailable ? (
          <div className="rounded-lg border border-[var(--color-danger,rgb(190,18,60))]/30 bg-[var(--color-danger,rgb(190,18,60))]/5 p-3 text-sm">
            <p className="inline-flex items-center gap-2 font-medium text-[var(--color-danger,rgb(190,18,60))]">
              <XCircle className="h-4 w-4" />
              {t("unavailable")}
            </p>
            <button
              type="button"
              onClick={() => setRange(undefined)}
              className="mt-1 text-xs text-[var(--color-muted-foreground)] underline-offset-2 hover:underline"
            >
              {t("tryOtherDates")}
            </button>
          </div>
        ) : quote && quote.ok && isAvailable ? (
          <div className="rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/5 p-3">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-success)]">
              <CheckCircle2 className="h-4 w-4" />
              {t("available")}
            </p>
            <dl className="mt-2.5 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[var(--color-muted-foreground)]">
                <dt>
                  {formatCurrencyEUR(quote.nightly_avg_eur, localeCode)} ×{" "}
                  {quote.nights} {t("nights")}
                </dt>
                <dd>{formatCurrencyEUR(quote.subtotal_eur, localeCode)}</dd>
              </div>
              <div className="flex items-center justify-between text-[var(--color-muted-foreground)]">
                <dt>{t("cleaning")}</dt>
                <dd>
                  {formatCurrencyEUR(quote.cleaning_fee_eur, localeCode)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2 text-base font-medium">
                <dt>{t("total")}</dt>
                <dd>{formatCurrencyEUR(quote.total_eur, localeCode)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>

      {isAvailable ? (
        <Button asChild size="lg" className="mt-3 w-full">
          <a href={continueHref}>{t("continueToBooking")}</a>
        </Button>
      ) : (
        <Button size="lg" className="mt-3 w-full" disabled>
          {t("continueToBooking")}
        </Button>
      )}

      <p className="mt-2.5 text-center text-xs text-[var(--color-muted-foreground)]">
        {t("noChargeYet")} · {t("freeCancellation")}
      </p>

      {!quote || !quote.ok ? (
        <div className="mt-4 flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
          <span>{t("cleaning")}</span>
          <span>{formatCurrencyEUR(cleaningFee, localeCode)}</span>
        </div>
      ) : null}

      <div className="mt-5 flex items-center gap-2 rounded-lg bg-[var(--color-muted)] p-2.5 text-xs text-[var(--color-muted-foreground)]">
        <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-success)]" />
        {t("secure")}
      </div>
    </aside>
  );
}

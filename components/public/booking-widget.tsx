"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { addDays, addMonths, format, parseISO, startOfToday } from "date-fns";
import { el as elLocale, enUS } from "date-fns/locale";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import {
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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

  const [checkIn, setCheckIn] = React.useState("");
  const [checkOut, setCheckOut] = React.useState("");
  const [guests, setGuests] = React.useState<number>(2);
  const [showCalendar, setShowCalendar] = React.useState(false);

  const [quote, setQuote] = React.useState<QuoteState | null>(null);
  const [quoteLoading, setQuoteLoading] = React.useState(false);
  const [hasChecked, setHasChecked] = React.useState(false);

  const [disabledDates, setDisabledDates] = React.useState<
    Array<{ from: Date; to: Date }>
  >([]);
  const [calendarLoading, setCalendarLoading] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    if (!showCalendar || disabledDates.length > 0) return;
    const today = startOfToday();
    const horizon = addMonths(today, 12);
    setCalendarLoading(true);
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
  }, [showCalendar, disabledDates.length, propertyId]);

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

  const handleCheck = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkIn || !checkOut || guests < 1) return;
    setHasChecked(true);
    setQuoteLoading(true);
    try {
      const fd = new FormData();
      fd.set("property_id", propertyId);
      fd.set("check_in", checkIn);
      fd.set("check_out", checkOut);
      fd.set("guests", String(guests));
      const result = await quotePublicBooking(null, fd);
      setQuote(result);
    } finally {
      setQuoteLoading(false);
    }
  };

  const onCalendarSelect = (range: DateRange | undefined) => {
    if (!range) {
      setCheckIn("");
      setCheckOut("");
      return;
    }
    if (range.from) setCheckIn(fmt(range.from));
    if (range.to) setCheckOut(fmt(range.to));
    setHasChecked(false);
    setQuote(null);
  };

  const selectedRange: DateRange | undefined = checkIn
    ? {
        from: parseISO(checkIn),
        to: checkOut ? parseISO(checkOut) : undefined,
      }
    : undefined;

  const isAvailable =
    quote?.ok && quote.available && quote.nights >= minNights;
  const continueHref =
    `/${locale}/book/${propertyId}` +
    `?check_in=${checkIn}&check_out=${checkOut}&guests=${guests}`;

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

      <form onSubmit={handleCheck} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-border)]">
          <div className="bg-[var(--color-card)] p-3">
            <Label htmlFor="check_in" className="!text-[10px]">
              {t("checkIn")}
            </Label>
            <Input
              id="check_in"
              name="check_in"
              type="date"
              required
              min={fmt(startOfToday())}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                setHasChecked(false);
                setQuote(null);
              }}
              className="h-8 border-0 px-0 text-sm shadow-none focus-visible:outline-none"
            />
          </div>
          <div className="bg-[var(--color-card)] p-3">
            <Label htmlFor="check_out" className="!text-[10px]">
              {t("checkOut")}
            </Label>
            <Input
              id="check_out"
              name="check_out"
              type="date"
              required
              min={checkIn || fmt(startOfToday())}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setHasChecked(false);
                setQuote(null);
              }}
              className="h-8 border-0 px-0 text-sm shadow-none focus-visible:outline-none"
            />
          </div>
          <div className="col-span-2 bg-[var(--color-card)] p-3">
            <Label htmlFor="guests" className="!text-[10px]">
              {t("guests")}
            </Label>
            <Input
              id="guests"
              name="guests"
              type="number"
              min={1}
              max={maxGuests}
              value={guests}
              onChange={(e) => {
                setGuests(
                  Math.min(
                    Math.max(parseInt(e.target.value || "1", 10), 1),
                    maxGuests,
                  ),
                );
                setHasChecked(false);
                setQuote(null);
              }}
              className="h-8 border-0 px-0 text-sm shadow-none focus-visible:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCalendar((v) => !v)}
          className="inline-flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-muted-foreground)] transition hover:border-[var(--color-foreground)]/30 hover:text-[var(--color-foreground)]"
          aria-expanded={showCalendar}
        >
          <span className="inline-flex items-center gap-2">
            <CalendarRange className="h-3.5 w-3.5" />
            {showCalendar ? t("hideCalendar") : t("showCalendar")}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              showCalendar ? "rotate-180" : ""
            }`}
          />
        </button>

        {showCalendar ? (
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-2">
            {calendarLoading ? (
              <p className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--color-muted-foreground)]">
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
                  selected={selectedRange}
                  onSelect={onCalendarSelect}
                  disabled={[
                    { before: startOfToday() },
                    ...disabledDates,
                  ]}
                  classNames={{
                    root: "rdp-aegean text-sm",
                    day_button:
                      "h-9 w-9 rounded-full hover:bg-[var(--color-muted)] aria-disabled:opacity-30 aria-disabled:line-through aria-disabled:cursor-not-allowed",
                    selected:
                      "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)]",
                    range_start:
                      "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)] rounded-l-full",
                    range_end:
                      "bg-[var(--color-primary)] !text-[var(--color-primary-foreground)] rounded-r-full",
                    range_middle:
                      "bg-[var(--color-muted)] !text-[var(--color-foreground)] rounded-none",
                    today:
                      "font-semibold text-[var(--color-primary)]",
                    caption_label:
                      "font-serif text-base tracking-tight px-1",
                    nav_button:
                      "h-7 w-7 rounded-full hover:bg-[var(--color-muted)] inline-flex items-center justify-center",
                  }}
                />
                <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-2 text-[11px] text-[var(--color-muted-foreground)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                    {t("calendarLegendSelected")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full border border-[var(--color-border)] bg-white" />
                    {t("calendarLegendAvailable")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-muted)] line-through opacity-60" />
                    {t("calendarLegendBooked")}
                  </span>
                </div>
              </>
            )}
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={quoteLoading || !checkIn || !checkOut}
        >
          {quoteLoading ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {tCommon("loading")}
            </span>
          ) : (
            tCommon("checkAvailability")
          )}
        </Button>
      </form>

      {hasChecked && quote ? (
        <div className="mt-4 space-y-3">
          {!quote.ok ? (
            <div className="rounded-lg border border-[var(--color-danger,rgb(190,18,60))]/30 bg-[var(--color-danger,rgb(190,18,60))]/5 p-3 text-sm">
              <p className="inline-flex items-center gap-2 font-medium text-[var(--color-danger,rgb(190,18,60))]">
                <XCircle className="h-4 w-4" />
                {reasonLabel(quote.reason, quote.effective_min_nights)}
              </p>
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                className="mt-1 text-xs text-[var(--color-muted-foreground)] underline-offset-2 hover:underline"
              >
                {t("tryOtherDates")}
              </button>
            </div>
          ) : !isAvailable ? (
            <div className="rounded-lg border border-[var(--color-danger,rgb(190,18,60))]/30 bg-[var(--color-danger,rgb(190,18,60))]/5 p-3 text-sm">
              <p className="inline-flex items-center gap-2 font-medium text-[var(--color-danger,rgb(190,18,60))]">
                <XCircle className="h-4 w-4" />
                {t("unavailable")}
              </p>
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                className="mt-1 text-xs text-[var(--color-muted-foreground)] underline-offset-2 hover:underline"
              >
                {t("tryOtherDates")}
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/5 p-3">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-success)]">
                <CheckCircle2 className="h-4 w-4" />
                {t("available")}
              </p>
              <dl className="mt-3 space-y-1.5 text-sm">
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
              <Button asChild size="lg" className="mt-3 w-full">
                <a href={continueHref}>{t("continueToBooking")}</a>
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-2 text-sm text-[var(--color-muted-foreground)]">
          <div className="flex items-center justify-between">
            <span>{t("cleaning")}</span>
            <span>{formatCurrencyEUR(cleaningFee, localeCode)}</span>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center gap-2 rounded-lg bg-[var(--color-muted)] p-3 text-xs text-[var(--color-muted-foreground)]">
        <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
        {t("secure")}
      </div>
    </aside>
  );
}

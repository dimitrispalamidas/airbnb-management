"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { format } from "date-fns";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrencyEUR } from "@/lib/utils";
import {
  quotePublicBooking,
  startBookingCheckout,
  type CheckoutState,
  type QuoteState,
} from "@/app/actions/public-booking";
import type { Locale } from "@/lib/supabase/types";

const today = () => format(new Date(), "yyyy-MM-dd");

type Initial = {
  check_in?: string;
  check_out?: string;
  guests?: number;
};

export function BookingForm({
  propertyId,
  propertySlug,
  basePrice,
  cleaningFee,
  minNights,
  maxGuests,
  locale,
  paymentsEnabled,
  initial,
}: {
  propertyId: string;
  propertySlug: string;
  basePrice: number;
  cleaningFee: number;
  minNights: number;
  maxGuests: number;
  locale: Locale;
  paymentsEnabled: boolean;
  initial?: Initial;
}) {
  void propertySlug;
  const t = useTranslations("booking");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

  const [checkIn, setCheckIn] = React.useState(initial?.check_in ?? "");
  const [checkOut, setCheckOut] = React.useState(initial?.check_out ?? "");
  const [guests, setGuests] = React.useState<number>(
    Math.min(Math.max(initial?.guests ?? 2, 1), maxGuests),
  );

  const [quote, setQuote] = React.useState<QuoteState | null>(null);
  const [quoteLoading, setQuoteLoading] = React.useState(false);
  const [submitState, setSubmitState] = React.useState<CheckoutState | null>(
    null,
  );
  const [submitting, startSubmitTransition] = React.useTransition();

  const canQuote = Boolean(checkIn && checkOut && guests >= 1);

  React.useEffect(() => {
    let cancelled = false;
    if (!canQuote) {
      const id = window.setTimeout(() => {
        if (!cancelled) setQuote(null);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(id);
      };
    }
    const id = window.setTimeout(async () => {
      const fd = new FormData();
      fd.set("property_id", propertyId);
      fd.set("check_in", checkIn);
      fd.set("check_out", checkOut);
      fd.set("guests", String(guests));
      setQuoteLoading(true);
      try {
        const next = await quotePublicBooking(null, fd);
        if (!cancelled) setQuote(next);
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [canQuote, propertyId, checkIn, checkOut, guests]);

  const reasonLabel = (reason: string, effectiveMinNights?: number) => {
    switch (reason) {
      case "min_nights":
        return `${t("minNights")}: ${effectiveMinNights ?? minNights}`;
      case "max_guests":
        return tCommon("guests") + ` ≤ ${maxGuests}`;
      case "range_invalid":
        return t("selectDates");
      case "unavailable":
        return t("unavailable");
      case "rate_limited":
        return tErrors("rateLimit");
      case "terms_required":
        return t("agreeTerms");
      case "payments_disabled":
        return tErrors("generic");
      case "validation_error":
      case "server_error":
      case "payment_init_failed":
      default:
        return tErrors("generic");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    fd.set("property_id", propertyId);
    fd.set("check_in", checkIn);
    fd.set("check_out", checkOut);
    fd.set("guests", String(guests));
    fd.set("locale", locale);
    startSubmitTransition(async () => {
      const result = await startBookingCheckout(null, fd);
      setSubmitState(result);
      if (result.ok) {
        window.location.href = result.checkout_url;
      }
    });
  };

  const totalAvailable =
    quote?.ok && quote.available && quote.nights >= minNights;

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <section className="space-y-4">
        <header>
          <h2 className="font-serif text-2xl tracking-tight">
            {t("selectDates")}
          </h2>
          <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
            {t("minNights")}: {minNights}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="check_in">{t("checkIn")}</Label>
            <Input
              id="check_in"
              name="check_in_display"
              type="date"
              required
              min={today()}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="check_out">{t("checkOut")}</Label>
            <Input
              id="check_out"
              name="check_out_display"
              type="date"
              required
              min={checkIn || today()}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="guests">{t("guests")}</Label>
            <Input
              id="guests"
              name="guests_display"
              type="number"
              required
              min={1}
              max={maxGuests}
              value={guests}
              onChange={(e) =>
                setGuests(
                  Math.min(
                    Math.max(parseInt(e.target.value || "1", 10), 1),
                    maxGuests,
                  ),
                )
              }
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <header>
          <h2 className="font-serif text-2xl tracking-tight">
            {t("guestDetails")}
          </h2>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="guest_name">{t("fullName")}</Label>
            <Input
              id="guest_name"
              name="guest_name"
              type="text"
              required
              autoComplete="name"
              minLength={2}
              maxLength={120}
            />
          </div>
          <div>
            <Label htmlFor="guest_email">{t("email")}</Label>
            <Input
              id="guest_email"
              name="guest_email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="guest_phone">{t("phone")}</Label>
            <Input
              id="guest_phone"
              name="guest_phone"
              type="tel"
              autoComplete="tel"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="notes">{t("notes")}</Label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              maxLength={1000}
              className="flex w-full rounded-lg border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] ring-focus"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="font-serif text-xl tracking-tight">{t("total")}</h3>

        {quoteLoading ? (
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--color-muted-foreground)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            {tCommon("loading")}
          </p>
        ) : !quote ? (
          <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">
            {t("selectDates")}
          </p>
        ) : !quote.ok ? (
          <p className="mt-4 text-sm text-[var(--color-danger,rgb(190,18,60))]">
            {reasonLabel(quote.reason, quote.effective_min_nights)}
          </p>
        ) : (
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted-foreground)]">
                {formatCurrencyEUR(quote.nightly_avg_eur, localeCode)}{" "}
                {tCommon("perNight")} × {quote.nights} {t("nights")}
              </dt>
              <dd>{formatCurrencyEUR(quote.subtotal_eur, localeCode)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted-foreground)]">
                {t("cleaning")}
              </dt>
              <dd>{formatCurrencyEUR(quote.cleaning_fee_eur, localeCode)}</dd>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-base font-medium">
              <dt>{t("total")}</dt>
              <dd>{formatCurrencyEUR(quote.total_eur, localeCode)}</dd>
            </div>
            {!quote.available ? (
              <p className="mt-2 text-xs text-[var(--color-danger,rgb(190,18,60))]">
                {t("unavailable")}
              </p>
            ) : null}
          </dl>
        )}
        {!quote && !quoteLoading ? (
          <p className="mt-2 text-xs text-[var(--color-muted-foreground)]">
            {tCommon("from")} {formatCurrencyEUR(basePrice, localeCode)}{" "}
            {tCommon("perNight")} ·{" "}
            {tCommon("from")} {formatCurrencyEUR(cleaningFee, localeCode)}{" "}
            {t("cleaning").toLowerCase()}
          </p>
        ) : null}
      </section>

      <section className="space-y-4">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="agree_terms"
            value="on"
            required
            className="mt-1 h-4 w-4 rounded border-[var(--color-border)]"
          />
          <span className="text-[var(--color-muted-foreground)]">
            {t("agreeTerms")}
          </span>
        </label>

        <input
          type="text"
          name="hp"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={
            submitting ||
            quoteLoading ||
            !totalAvailable ||
            !paymentsEnabled
          }
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> {tCommon("loading")}
            </span>
          ) : (
            t("payAndBook")
          )}
        </Button>

        {!paymentsEnabled ? (
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {tErrors("generic")}
          </p>
        ) : null}

        {submitState && !submitState.ok ? (
          <p className="text-sm text-[var(--color-danger,rgb(190,18,60))]">
            {reasonLabel(submitState.reason, submitState.effective_min_nights)}
          </p>
        ) : null}

        <div className="flex items-center gap-2 rounded-lg bg-[var(--color-muted)] p-3 text-xs text-[var(--color-muted-foreground)]">
          <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
          {t("secure")}
        </div>
      </section>
    </form>
  );
}

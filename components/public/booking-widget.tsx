import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatCurrencyEUR } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";
import { ShieldCheck } from "lucide-react";

export function BookingWidget({
  propertyId,
  basePrice,
  cleaningFee,
  minNights,
  maxGuests,
}: {
  propertyId: string;
  basePrice: number;
  cleaningFee: number;
  minNights: number;
  maxGuests: number;
}) {
  const t = useTranslations("booking");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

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

      <form
        method="get"
        action={`/${locale}/book/${propertyId}`}
        className="mt-6 space-y-4"
      >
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
              defaultValue={2}
              required
              className="h-8 border-0 px-0 text-sm shadow-none focus-visible:outline-none"
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full">
          {tCommon("checkAvailability")}
        </Button>
      </form>

      <div className="mt-6 space-y-2 text-sm text-[var(--color-muted-foreground)]">
        <div className="flex items-center justify-between">
          <span>{t("cleaning")}</span>
          <span>{formatCurrencyEUR(cleaningFee, localeCode)}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-lg bg-[var(--color-muted)] p-3 text-xs text-[var(--color-muted-foreground)]">
        <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
        {t("secure")}
      </div>
    </aside>
  );
}

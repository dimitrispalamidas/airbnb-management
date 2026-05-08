import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { localizedField } from "@/lib/queries/properties";
import { formatDate } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "booking.success" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

type SearchParams = { s?: string; t?: string };

async function findBookingByOrder(orderCode?: string) {
  if (!orderCode) return null;
  const supabase = createSupabaseServiceRoleClient();
  const { data } = await supabase
    .from("bookings")
    .select(
      `id, status, check_in, check_out, total_eur, locale, viva_order_code,
       property:properties(slug, name)`,
    )
    .eq("viva_order_code", orderCode)
    .maybeSingle();
  return data;
}

export default async function BookingSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "booking.success" });
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

  const booking = await findBookingByOrder(sp.s);
  const localeKey = locale as Locale;

  const propertyName = booking?.property
    ? localizedField(
        (booking.property as { name?: { el?: string; en?: string } }).name,
        localeKey,
        (booking.property as { slug?: string }).slug ?? "",
      )
    : "";
  const propertySlug = booking?.property
    ? (booking.property as { slug?: string }).slug
    : null;

  return (
    <section className="container-prose flex min-h-[60vh] flex-col items-center justify-center pb-24 pt-16 text-center">
      <CheckCircle2 className="h-16 w-16 text-[var(--color-success)]" />
      <h1 className="editorial-h1 mt-6">{t("title")}</h1>
      <p className="mt-3 max-w-xl text-base text-[var(--color-muted-foreground)]">
        {t("subtitle")}
      </p>

      {booking ? (
        <dl className="mt-10 grid w-full max-w-md grid-cols-2 gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 text-left text-sm">
          {propertyName ? (
            <div className="col-span-2">
              <dt className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                {propertyName}
              </dt>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-[var(--color-muted-foreground)]">
              {t("checkIn")}
            </dt>
            <dd>{formatDate(booking.check_in as string, localeCode)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-muted-foreground)]">
              {t("checkOut")}
            </dt>
            <dd>{formatDate(booking.check_out as string, localeCode)}</dd>
          </div>
          {booking.viva_order_code ? (
            <div className="col-span-2">
              <dt className="text-xs text-[var(--color-muted-foreground)]">
                {t("reference")}
              </dt>
              <dd className="font-mono text-xs">
                {String(booking.viva_order_code)}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {propertySlug ? (
          <Button asChild variant="outline">
            <Link href={`/properties/${propertySlug}`}>
              {t("viewProperty")}
            </Link>
          </Button>
        ) : null}
        <Button asChild>
          <Link href="/properties">{t("viewProperty")}</Link>
        </Button>
      </div>
    </section>
  );
}

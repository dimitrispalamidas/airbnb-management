import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

import { PageHero } from "@/components/public/page-hero";
import { PropertyCard } from "@/components/public/property-card";
import { PropertyFilters } from "@/components/public/property-filters";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { listCities, listProperties } from "@/lib/queries/properties";
import { bookingUrl } from "@/lib/urls";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "properties" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: bookingUrl(locale, "/properties"),
      languages: {
        el: bookingUrl("el", "/properties"),
        en: bookingUrl("en", "/properties"),
      },
    },
  };
}

export default async function PropertiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const sp = await searchParams;
  const city = typeof sp.city === "string" ? sp.city : undefined;
  const minGuests = sp.guests ? Number(sp.guests) : undefined;
  const bedrooms = sp.bedrooms ? Number(sp.bedrooms) : undefined;

  const t = await getTranslations("properties");
  const tNav = await getTranslations("nav");

  const [properties, cities] = await Promise.all([
    listProperties({ city, minGuests, bedrooms }),
    listCities(),
  ]);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: tNav("home"), url: `/${locale}` },
          { name: tNav("properties"), url: `/${locale}/properties` },
        ]}
      />

      <PageHero title={t("title")} subtitle={t("subtitle")} />

      <section className="bg-[var(--color-background)]">
        <div className="container-prose grid gap-10 py-16 md:grid-cols-[280px_1fr] md:py-24">
          <aside className="md:sticky md:top-24 md:self-start">
            <PropertyFilters cities={cities} />
          </aside>

          <div>
            <p className="text-sm text-[var(--color-muted-foreground)]">
              {t("showingCount", { count: properties.length })}
            </p>

            {properties.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-muted)] p-12 text-center">
                <p className="font-serif text-2xl tracking-tight">
                  {t("empty")}
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
                  {t("emptyHint")}
                </p>
                <Button asChild variant="outline" size="sm" className="mt-6">
                  <Link href="/properties">{t("resetFilters")}</Link>
                </Button>
              </div>
            ) : (
              <div className="mt-6 grid gap-8 sm:grid-cols-2">
                {properties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

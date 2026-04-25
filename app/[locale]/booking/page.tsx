import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { BookingHeroSearch } from "@/components/booking/hero-search";
import { FeaturedProperties } from "@/components/booking/featured-properties";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { listCities } from "@/lib/queries/properties";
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
      canonical: bookingUrl(locale),
      languages: {
        el: bookingUrl("el"),
        en: bookingUrl("en"),
        "x-default": bookingUrl("el"),
      },
    },
    openGraph: {
      title: t("title"),
      description: t("subtitle"),
      type: "website",
      locale: locale === "el" ? "el_GR" : "en_GB",
      url: bookingUrl(locale),
    },
  };
}

export default async function BookingHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("properties");
  const tCommon = await getTranslations("common");
  const cities = await listCities();

  return (
    <>
      <OrganizationJsonLd />

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image
            src="https://images.unsplash.com/photo-1499678329028-101435549a4e?auto=format&fit=crop&w=2400&q=80"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-[var(--color-background)]" />
        </div>

        <div className="container-prose flex min-h-[min(88vh,920px)] flex-col justify-end pb-14 pt-28 md:pb-20 md:pt-36">
          <p className="mb-4 inline-flex w-fit items-center rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/95 backdrop-blur-sm">
            {t("heroBadge")}
          </p>
          <h1 className="editorial-h1 max-w-4xl text-white drop-shadow-sm">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/92 md:text-lg">
            {t("subtitle")}
          </p>

          <BookingHeroSearch cities={cities} />
        </div>
      </section>

      <FeaturedProperties />

      <section className="bg-[var(--color-background)]">
        <div className="container-prose py-20">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary)] px-8 py-16 text-[var(--color-primary-foreground)] md:px-16 md:py-24">
            <div className="absolute inset-y-0 right-0 -z-0 w-1/2 bg-[radial-gradient(ellipse_at_right,white_0%,transparent_60%)] opacity-15" />
            <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="editorial-h2 text-[var(--color-primary-foreground)]">
                  {t("bookingCtaTitle")}
                </h2>
                <p className="mt-4 text-base text-white/85 md:text-lg">
                  {t("bookingCtaSubtitle")}
                </p>
              </div>
              <Button asChild size="lg" variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/properties">
                  {tCommon("viewAll")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

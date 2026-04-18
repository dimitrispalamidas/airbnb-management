import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FeaturedProperties } from "@/components/sections/featured-properties";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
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
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-[var(--color-background)]" />
        </div>

        <div className="container-prose flex min-h-[72vh] flex-col justify-end pb-16 pt-32 md:pb-24">
          <h1 className="editorial-h1 max-w-4xl text-white">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
            {t("subtitle")}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="/properties">
                <Search className="h-4 w-4" />
                {tCommon("viewAll")}
              </Link>
            </Button>
          </div>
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
                  {t("title")}
                </h2>
                <p className="mt-4 text-base text-white/85 md:text-lg">
                  {t("subtitle")}
                </p>
              </div>
              <Button asChild size="lg" variant="accent">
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

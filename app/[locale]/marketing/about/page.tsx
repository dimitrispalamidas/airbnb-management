import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ShieldCheck, Sparkles, Cpu } from "lucide-react";
import { routing } from "@/i18n/routing";

import { MarketingPageHero } from "@/components/marketing/page-hero";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { StatsSection } from "@/components/marketing/stats";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { marketingUrl } from "@/lib/urls";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: marketingUrl(locale, "/about"),
      languages: {
        el: marketingUrl("el", "/about"),
        en: marketingUrl("en", "/about"),
      },
    },
  };
}

const VALUE_KEYS = [
  { key: "transparency", icon: ShieldCheck },
  { key: "craft", icon: Sparkles },
  { key: "tech", icon: Cpu },
] as const;

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("about");
  const tNav = await getTranslations("nav");

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: tNav("home"), url: `/${locale}` },
          { name: tNav("about"), url: `/${locale}/about` },
        ]}
      />

      <MarketingPageHero
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <section className="section">
        <div className="container-prose grid gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem]">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                alt=""
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 ring-1 ring-inset ring-[var(--color-foreground)]/10"
              />
            </div>
          </div>
          <div className="md:col-span-7">
            <p className="kicker mb-4">{t("story.title")}</p>
            <h2 className="display-2 text-balance">{t("title")}</h2>
            <div className="lead mt-8 space-y-5">
              <p>{t("story.p1")}</p>
              <p>{t("story.p2")}</p>
            </div>
          </div>
        </div>
      </section>

      <StatsSection />

      <section className="section">
        <div className="container-prose">
          <div className="mb-12 max-w-2xl">
            <p className="kicker mb-4">{t("values.title")}</p>
            <h2 className="display-2">{t("values.title")}</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {VALUE_KEYS.map(({ key, icon: Icon }) => (
              <div key={key} className="card-soft p-7">
                <span className="icon-chip">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">
                  {t(`values.items.${key}.title`)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {t(`values.items.${key}.desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

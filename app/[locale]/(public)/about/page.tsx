import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

import { PageHero } from "@/components/public/page-hero";
import { CtaBanner } from "@/components/sections/cta-banner";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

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
      canonical: `/${locale}/about`,
      languages: { el: "/el/about", en: "/en/about" },
    },
  };
}

const VALUE_KEYS = ["transparency", "craft", "tech"] as const;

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

      <PageHero
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <section className="bg-[var(--color-background)]">
        <div className="container-prose grid gap-12 py-24 md:grid-cols-5 md:py-32">
          <div className="md:col-span-2">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                alt=""
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="md:col-span-3">
            <p className="kicker">{t("story.title")}</p>
            <h2 className="editorial-h2 mt-3">
              {t("title")}
            </h2>
            <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--color-muted-foreground)] md:text-lg">
              <p>{t("story.p1")}</p>
              <p>{t("story.p2")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-muted)]">
        <div className="container-prose py-24 md:py-32">
          <p className="kicker">{t("values.title")}</p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {VALUE_KEYS.map((key) => (
              <div
                key={key}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-8"
              >
                <h3 className="font-serif text-2xl tracking-tight">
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

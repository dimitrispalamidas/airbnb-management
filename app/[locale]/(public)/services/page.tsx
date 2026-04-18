import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

import { PageHero } from "@/components/public/page-hero";
import { Services as ServicesGrid } from "@/components/sections/services";
import { Process } from "@/components/sections/process";
import { CtaBanner } from "@/components/sections/cta-banner";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/seo/json-ld";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "services" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: `/${locale}/services`,
      languages: { el: "/el/services", en: "/en/services" },
    },
  };
}

const PRICING_KEYS = ["essentials", "premium", "fullService"] as const;
const PRICING_FEATURES: Record<(typeof PRICING_KEYS)[number], number> = {
  essentials: 6,
  premium: 9,
  fullService: 12,
};

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("services");
  const tNav = await getTranslations("nav");

  const faqItems = (t.raw("faq.items") as Array<{ q: string; a: string }>) ?? [];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: tNav("home"), url: `/${locale}` },
          { name: tNav("services"), url: `/${locale}/services` },
        ]}
      />
      <FaqJsonLd items={faqItems} />

      <PageHero
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <ServicesGrid />
      <Process />

      <section className="bg-[var(--color-background)]">
        <div className="container-prose py-24 md:py-32">
          <div className="max-w-2xl">
            <p className="kicker">{t("pricing.title")}</p>
            <h2 className="editorial-h2 mt-3">{t("pricing.subtitle")}</h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PRICING_KEYS.map((key, i) => {
              const isFeatured = key === "premium";
              return (
                <Card
                  key={key}
                  className={
                    isFeatured
                      ? "border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]"
                      : ""
                  }
                >
                  <CardContent className="flex h-full flex-col gap-6 p-8 pt-8">
                    <div>
                      <p className="kicker">{t(`pricing.items.${key}.name`)}</p>
                      <p className="mt-3 font-serif text-5xl tracking-tight">
                        {t(`pricing.items.${key}.price`)}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                        per booking revenue
                      </p>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                      {t(`pricing.items.${key}.desc`)}
                    </p>
                    <ul className="mt-2 space-y-2 text-sm">
                      {Array.from({ length: PRICING_FEATURES[key] }).map((_, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                          <span className="text-[var(--color-muted-foreground)]">
                            Feature {idx + 1 + i * 6}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-muted)]">
        <div className="container-prose py-24 md:py-32">
          <h2 className="editorial-h2 max-w-2xl">{t("faq.title")}</h2>
          <dl className="mt-12 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {faqItems.map((item, idx) => (
              <div key={idx} className="grid gap-4 py-8 md:grid-cols-3">
                <dt className="font-serif text-xl tracking-tight">{item.q}</dt>
                <dd className="text-sm leading-relaxed text-[var(--color-muted-foreground)] md:col-span-2 md:text-base">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

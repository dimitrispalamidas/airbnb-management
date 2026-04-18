import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Check, Star } from "lucide-react";
import { routing } from "@/i18n/routing";

import { MarketingPageHero } from "@/components/marketing/page-hero";
import { ServicesBento } from "@/components/marketing/services-bento";
import { ProcessSection } from "@/components/marketing/process";
import { ComplianceSection } from "@/components/marketing/compliance";
import { FaqSection } from "@/components/marketing/faq";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/seo/json-ld";
import { marketingUrl } from "@/lib/urls";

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
      canonical: marketingUrl(locale, "/services"),
      languages: {
        el: marketingUrl("el", "/services"),
        en: marketingUrl("en", "/services"),
      },
    },
  };
}

const PRICING_KEYS = ["essentials", "premium", "fullService"] as const;
const PRICING_FEATURES: Record<(typeof PRICING_KEYS)[number], string[]> = {
  essentials: [
    "Channel listings (Airbnb, Booking, Vrbo)",
    "Guest comms 24/7",
    "Cleaning coordination",
    "Monthly payout report",
    "AADE registry filings",
    "Owner dashboard access",
  ],
  premium: [
    "Everything in Essentials",
    "Editorial photography",
    "Dynamic pricing engine",
    "Premium copy & SEO",
    "Direct bookings (commission-free)",
    "myDATA invoicing",
  ],
  fullService: [
    "Everything in Premium",
    "Concierge for guests",
    "On-demand maintenance",
    "Quarterly inventory refresh",
    "Legal & tax assistance",
    "Dedicated account manager",
  ],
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

      <MarketingPageHero
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <ServicesBento />
      <ProcessSection />

      <section className="section surface-warm">
        <div className="container-prose">
          <div className="mb-12 max-w-2xl">
            <p className="kicker mb-4">{t("pricing.title")}</p>
            <h2 className="display-2 text-balance">{t("pricing.subtitle")}</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PRICING_KEYS.map((key) => {
              const isFeatured = key === "premium";
              return (
                <article
                  key={key}
                  className={`relative flex flex-col gap-6 rounded-[2rem] p-8 ${
                    isFeatured
                      ? "bg-[var(--color-foreground)] text-[var(--color-background)] shadow-[var(--shadow-float)]"
                      : "bg-[var(--color-background)] shadow-[var(--shadow-soft)]"
                  }`}
                >
                  {isFeatured ? (
                    <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-medium text-[var(--color-accent-foreground)]">
                      <Star className="h-3 w-3 fill-current" />
                      Recommended
                    </span>
                  ) : null}

                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.16em] ${
                        isFeatured
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-accent-deep)]"
                      }`}
                    >
                      {t(`pricing.items.${key}.name`)}
                    </p>
                    <p className="mt-3 text-6xl font-semibold tracking-tight">
                      {t(`pricing.items.${key}.price`)}
                    </p>
                    <p
                      className={`mt-1 text-xs ${
                        isFeatured
                          ? "text-white/60"
                          : "text-[var(--color-muted-foreground)]"
                      }`}
                    >
                      per booking revenue
                    </p>
                  </div>

                  <p
                    className={`text-sm leading-relaxed ${
                      isFeatured
                        ? "text-white/80"
                        : "text-[var(--color-muted-foreground)]"
                    }`}
                  >
                    {t(`pricing.items.${key}.desc`)}
                  </p>

                  <ul className="mt-2 space-y-2.5 text-sm">
                    {PRICING_FEATURES[key].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isFeatured
                              ? "text-[var(--color-accent)]"
                              : "text-[var(--color-accent-deep)]"
                          }`}
                        />
                        <span
                          className={
                            isFeatured
                              ? "text-white/90"
                              : "text-[var(--color-foreground)]/80"
                          }
                        >
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <ComplianceSection />

      <FaqSection
        kicker={tNav("services")}
        title={t("faq.title")}
        items={faqItems}
      />

      <CtaBanner />
    </>
  );
}

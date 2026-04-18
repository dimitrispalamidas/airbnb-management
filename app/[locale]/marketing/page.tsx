import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { marketingUrl } from "@/lib/urls";

import { MarketingHero } from "@/components/marketing/hero";
import { TrustStrip } from "@/components/marketing/trust-strip";
import { StatsSection } from "@/components/marketing/stats";
import { ServicesBento } from "@/components/marketing/services-bento";
import { ProcessSection } from "@/components/marketing/process";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { TestimonialsSection } from "@/components/marketing/testimonials";
import { ComplianceSection } from "@/components/marketing/compliance";
import { FaqSectionServer } from "@/components/marketing/faq-server";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { IntegrationsSection } from "@/components/marketing/integrations";
import { OrganizationJsonLd, LocalBusinessJsonLd } from "@/components/seo/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "marketing.hero" });
  return {
    title: `${t("title")} ${t("titleAccent")}`,
    description: t("subtitle"),
    alternates: {
      canonical: marketingUrl(locale),
      languages: {
        el: marketingUrl("el"),
        en: marketingUrl("en"),
        "x-default": marketingUrl("el"),
      },
    },
    openGraph: {
      title: `${t("title")} ${t("titleAccent")}`,
      description: t("subtitle"),
      type: "website",
      locale: locale === "el" ? "el_GR" : "en_GB",
      url: marketingUrl(locale),
    },
  };
}

export default async function MarketingHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <>
      <OrganizationJsonLd />
      <LocalBusinessJsonLd />
      <MarketingHero />
      <TrustStrip />
      <ServicesBento />
      <StatsSection />
      <ProcessSection />
      <DashboardPreview />
      <TestimonialsSection />
      <ComplianceSection />
      <IntegrationsSection />
      <FaqSectionServer />
      <CtaBanner />
    </>
  );
}

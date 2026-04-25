import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { marketingUrl } from "@/lib/urls";

import HeroSection from "@/components/hero-section";
import LogoCloud from "@/components/logo-cloud";
import FeaturesSection from "@/components/features-12";
import HowItWorks from "@/components/how-it-works";
import Pricing from "@/components/pricing";
import FAQs from "@/components/faqs";
import CallToAction from "@/components/call-to-action";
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
      <HeroSection />
      <LogoCloud />
      <FeaturesSection />
      <HowItWorks />
      <Pricing />
      <FAQs />
      <CallToAction />
    </>
  );
}

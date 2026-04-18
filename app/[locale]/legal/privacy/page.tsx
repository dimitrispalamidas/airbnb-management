import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { LegalPage } from "@/components/public/legal-page";
import { marketingUrl } from "@/lib/urls";

const LAST_UPDATED = "2026-04-18";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "legal.privacy" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: marketingUrl(locale, "/legal/privacy"),
      languages: {
        el: marketingUrl("el", "/legal/privacy"),
        en: marketingUrl("en", "/legal/privacy"),
      },
    },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <LegalPage document="privacy" lastUpdated={LAST_UPDATED} />;
}

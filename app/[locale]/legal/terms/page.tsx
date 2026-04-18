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
  const t = await getTranslations({ locale, namespace: "legal.terms" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: marketingUrl(locale, "/legal/terms"),
      languages: {
        el: marketingUrl("el", "/legal/terms"),
        en: marketingUrl("en", "/legal/terms"),
      },
    },
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <LegalPage document="terms" lastUpdated={LAST_UPDATED} />;
}

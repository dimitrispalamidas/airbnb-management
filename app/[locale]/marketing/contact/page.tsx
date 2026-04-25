import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { ContactBlock } from "@/components/contact-1";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { publicEnv } from "@/lib/env";
import { marketingUrl } from "@/lib/urls";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "contact" });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: {
      canonical: marketingUrl(locale, "/contact"),
      languages: {
        el: marketingUrl("el", "/contact"),
        en: marketingUrl("en", "/contact"),
      },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("contact");
  const tNav = await getTranslations("nav");

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: tNav("home"), url: `/${locale}` },
          { name: tNav("contact"), url: `/${locale}/contact` },
        ]}
      />

      <ContactBlock
        kicker={t("info.kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
        emailLabel={t("info.email")}
        email={publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
        phoneLabel={t("info.phone")}
        phone={publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
        officeLabel={t("info.address")}
        location={t("info.location")}
        responseTimeLabel={t("info.responseTime")}
        responseValue={t("info.responseValue")}
      />
    </>
  );
}

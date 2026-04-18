import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";

import { ContactForm } from "@/components/public/contact-form";
import { PageHero } from "@/components/public/page-hero";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { publicEnv } from "@/lib/env";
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
      canonical: `/${locale}/contact`,
      languages: { el: "/el/contact", en: "/en/contact" },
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

      <PageHero kicker={tNav("contact")} title={t("title")} subtitle={t("subtitle")} />

      <section className="container-prose grid gap-16 pb-24 md:grid-cols-[1fr_320px] md:pb-32">
        <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm md:p-10">
          <ContactForm />
        </div>

        <aside className="space-y-8 text-sm">
          <div>
            <h3 className="font-serif text-xl tracking-tight">
              {t("info.title")}
            </h3>
            <ul className="mt-4 space-y-3 text-[var(--color-muted-foreground)]">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                <a
                  href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`}
                  className="hover:text-[var(--color-foreground)]"
                >
                  {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                <a
                  href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                  className="hover:text-[var(--color-foreground)]"
                >
                  {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Athens · Greece</span>
              </li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { ContactForm } from "@/components/public/contact-form";
import { MarketingPageHero } from "@/components/marketing/page-hero";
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

      <MarketingPageHero
        kicker={tNav("contact")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <section className="section-tight">
        <div className="container-prose grid gap-10 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <p className="kicker mb-4">{t("info.title")}</p>
            <ul className="space-y-4">
              <li className="card-soft flex items-start gap-3 p-5">
                <span className="icon-chip flex-shrink-0">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    Email
                  </p>
                  <a
                    href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`}
                    className="text-sm font-medium hover:text-[var(--color-accent-deep)]"
                  >
                    {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
                  </a>
                </div>
              </li>
              <li className="card-soft flex items-start gap-3 p-5">
                <span className="icon-chip flex-shrink-0">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    Phone
                  </p>
                  <a
                    href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                    className="text-sm font-medium hover:text-[var(--color-accent-deep)]"
                  >
                    {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
                  </a>
                </div>
              </li>
              <li className="card-soft flex items-start gap-3 p-5">
                <span className="icon-chip flex-shrink-0">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    {t("info.address")}
                  </p>
                  <p className="text-sm font-medium">
                    Καλαμάτα, Μεσσηνία
                  </p>
                </div>
              </li>
              <li className="card-soft flex items-start gap-3 p-5">
                <span className="icon-chip flex-shrink-0">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    Response time
                  </p>
                  <p className="text-sm font-medium">&lt; 24h</p>
                </div>
              </li>
            </ul>
          </aside>

          <div className="lg:col-span-8">
            <div className="card-float p-6 md:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

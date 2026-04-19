import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  Sparkles,
  Cpu,
  MapPin,
  Scale,
  Receipt,
  ArrowRight,
} from "lucide-react";
import { routing } from "@/i18n/routing";

import { CtaBanner } from "@/components/marketing/cta-banner";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { marketingUrl } from "@/lib/urls";
import { Link } from "@/i18n/navigation";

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
      canonical: marketingUrl(locale, "/about"),
      languages: {
        el: marketingUrl("el", "/about"),
        en: marketingUrl("en", "/about"),
      },
    },
  };
}

const VALUE_KEYS = [
  { key: "transparency", icon: ShieldCheck },
  { key: "craft", icon: Sparkles },
  { key: "tech", icon: Cpu },
] as const;

const WHY_KEYS = [
  { key: "local", icon: MapPin },
  { key: "legal", icon: Scale },
  { key: "single", icon: Receipt },
] as const;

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

      {/* ── Hero ── */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-background)]">
        <div className="container-prose grid gap-12 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <p className="kicker mb-5">{t("kicker")}</p>
            <h1 className="display-1 text-balance">{t("title")}</h1>
            <p className="lead mt-5 max-w-lg">{t("subtitle")}</p>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-5 py-2.5 text-sm font-medium text-[var(--color-background)] hover:opacity-90"
            >
              {tNav("contact")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image
              src="https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1400&q=80"
              alt="Messinia property"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="border-b border-[var(--color-border)]">
        <div className="container-prose grid grid-cols-2 divide-x divide-[var(--color-border)] md:grid-cols-4">
          {[
            { value: "14", label: locale === "el" ? "Μέρες έως live listing" : "Days to live listing" },
            { value: "+38%", label: locale === "el" ? "Τυπική αύξηση εσόδων (αγορά Μεσσηνίας)" : "Typical revenue uplift (Messinia market)" },
            { value: "8+", label: locale === "el" ? "OTA κανάλια, συγχρονισμένα" : "OTA channels, synced" },
            { value: "100%", label: locale === "el" ? "Συμμόρφωση ΑΑΔΕ & myDATA" : "AADE & myDATA compliance" },
          ].map((s) => (
            <div key={s.label} className="px-6 py-8 text-center">
              <p className="text-3xl font-bold tracking-tight text-[var(--color-foreground)]">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="section">
        <div className="container-prose grid gap-12 md:grid-cols-12 md:items-start">
          <div className="md:col-span-4">
            <p className="kicker mb-4">{t("mission.kicker")}</p>
            <h2 className="display-2 text-balance">{t("mission.title")}</h2>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <p className="text-base leading-relaxed text-[var(--color-muted-foreground)] md:text-lg">
              {t("mission.body")}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[var(--color-border)]">
              {[
                {
                  n: "€0",
                  l: locale === "el" ? "Setup fee — πληρώνεις μόνο όταν κερδίζεις" : "Setup fee — you pay only when you earn",
                },
                {
                  n: "8+",
                  l: locale === "el" ? "OTA κανάλια, συγχρονισμένα" : "OTA channels, synced",
                },
                {
                  n: "6",
                  l: locale === "el" ? "Περιοχές Μεσσηνίας" : "Areas in Messinia",
                },
                {
                  n: "24/7",
                  l: locale === "el" ? "Υποστήριξη επισκεπτών" : "Guest support",
                },
              ].map((item) => (
                <div
                  key={item.n}
                  className="bg-[var(--color-muted)] px-6 py-5"
                >
                  <p className="text-2xl font-bold tabular-nums text-[var(--color-foreground)]">
                    {item.n}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">
                    {item.l}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="section border-y border-[var(--color-border)] bg-[var(--color-muted)]">
        <div className="container-prose">
          <div className="mb-10 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <p className="kicker">{t("values.title")}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {VALUE_KEYS.map(({ key, icon: Icon }) => (
              <div
                key={key}
                className="flex flex-col gap-4 rounded-2xl bg-[var(--color-background)] p-6"
              >
                <span className="icon-chip">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{t(`values.items.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {t(`values.items.${key}.desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Story + photo ── */}
      <section className="section">
        <div className="container-prose grid gap-12 md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80"
              alt="Messinia landscape"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="kicker mb-4">{t("story.title")}</p>
            <div className="space-y-4 text-base leading-relaxed text-[var(--color-muted-foreground)]">
              <p>{t("story.p1")}</p>
              <p>{t("story.p2")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why us ── */}
      <section className="section surface-warm">
        <div className="container-prose">
          <p className="kicker mb-10">{t("whyUs.kicker")}</p>
          <div className="grid gap-6 md:grid-cols-3">
            {WHY_KEYS.map(({ key, icon: Icon }) => (
              <div key={key} className="flex gap-4">
                <span className="icon-chip flex-shrink-0">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{t(`whyUs.items.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {t(`whyUs.items.${key}.desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

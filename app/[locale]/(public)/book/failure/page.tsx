import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { XCircle } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "booking.failure" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function BookingFailurePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "booking.failure" });

  return (
    <section className="container-prose flex min-h-[60vh] flex-col items-center justify-center pb-24 pt-16 text-center">
      <XCircle className="h-16 w-16 text-[var(--color-danger,rgb(190,18,60))]" />
      <h1 className="editorial-h1 mt-6">{t("title")}</h1>
      <p className="mt-3 max-w-xl text-base text-[var(--color-muted-foreground)]">
        {t("subtitle")}
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Button asChild variant="outline">
          <Link href="/properties">{t("browse")}</Link>
        </Button>
      </div>
    </section>
  );
}

import { setRequestLocale, getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/public/header";
import { Footer } from "@/components/public/footer";
import { PaletteSwitcher } from "@/components/public/palette-switcher";
import { MobileCtaBar } from "@/components/marketing/mobile-cta-bar";

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("marketing.hero");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileCtaBar href="/contact" label={t("ctaPrimary")} />
      {process.env.NODE_ENV === "development" ? <PaletteSwitcher /> : null}
    </div>
  );
}

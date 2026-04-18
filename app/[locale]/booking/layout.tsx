import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { BookingHeader } from "@/components/booking/header";
import { BookingFooter } from "@/components/booking/footer";

export default async function BookingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen flex-col">
      <BookingHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <BookingFooter />
    </div>
  );
}

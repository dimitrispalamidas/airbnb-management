import { headers } from "next/headers";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/public/header";
import { Footer } from "@/components/public/footer";
import { BookingHeader } from "@/components/booking/header";
import { BookingFooter } from "@/components/booking/footer";
import { surfaceForHost } from "@/lib/urls";

export default async function LegalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const reqHeaders = await headers();
  const surface = surfaceForHost(reqHeaders.get("host"));

  return (
    <div className="flex min-h-screen flex-col">
      {surface === "booking" ? <BookingHeader /> : <Header />}
      <main id="main" className="flex-1">
        {children}
      </main>
      {surface === "booking" ? <BookingFooter /> : <Footer />}
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import {
  Geist_Mono,
  Inter,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";
import { publicEnv } from "@/lib/env";
import {
  BOOKING_ORIGIN,
  MARKETING_ORIGIN,
  surfaceForHost,
} from "@/lib/urls";
import { CookieConsentClient } from "@/components/public/cookie-consent-mount";
import { ConsentAwareAnalytics } from "@/components/public/analytics";
import "../globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "greek"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf9f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c10" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export async function generateMetadata(): Promise<Metadata> {
  const reqHeaders = await headers();
  const surface = surfaceForHost(reqHeaders.get("host"));
  const origin = surface === "booking" ? BOOKING_ORIGIN : MARKETING_ORIGIN;

  return {
    metadataBase: new URL(origin),
    title: {
      default: publicEnv.NEXT_PUBLIC_SITE_NAME,
      template: `%s · ${publicEnv.NEXT_PUBLIC_SITE_NAME}`,
    },
    applicationName: publicEnv.NEXT_PUBLIC_SITE_NAME,
    authors: [{ name: publicEnv.NEXT_PUBLIC_SITE_NAME }],
    creator: publicEnv.NEXT_PUBLIC_SITE_NAME,
    publisher: publicEnv.NEXT_PUBLIC_SITE_NAME,
    formatDetection: { telephone: false, email: false, address: false },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    icons: { icon: "/favicon.ico" },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <body
        className="min-h-screen bg-background text-foreground"
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[var(--color-foreground)] focus:px-3 focus:py-2 focus:text-sm focus:text-white"
        >
          {tCommon("skipToContent")}
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
          <CookieConsentClient />
        </NextIntlClientProvider>
        <Toaster position="top-center" richColors closeButton />
        <ConsentAwareAnalytics
          plausibleDomain={publicEnv.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
          plausibleScriptUrl={publicEnv.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL}
        />
      </body>
    </html>
  );
}

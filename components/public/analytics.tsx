"use client";

import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { useConsent } from "@/components/public/cookie-consent";

export function ConsentAwareAnalytics({
  plausibleDomain,
  plausibleScriptUrl,
}: {
  plausibleDomain?: string;
  plausibleScriptUrl: string;
}) {
  const consent = useConsent();
  if (consent !== "all") return null;

  return (
    <>
      <Analytics />
      {plausibleDomain ? (
        <Script
          defer
          src={plausibleScriptUrl}
          data-domain={plausibleDomain}
          strategy="afterInteractive"
        />
      ) : null}
    </>
  );
}

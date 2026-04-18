"use client";

import dynamic from "next/dynamic";

export const CookieConsentClient = dynamic(
  () =>
    import("./cookie-consent").then((mod) => ({ default: mod.CookieConsent })),
  { ssr: false },
);

"use client";

import Script from "next/script";

/**
 * Free live chat: [Tawk.to](https://www.tawk.to/) — sign up, then Admin → Chat Widget
 * → copy Property ID & Widget ID into `.env`:
 *   NEXT_PUBLIC_TAWK_PROPERTY_ID=...
 *   NEXT_PUBLIC_TAWK_WIDGET_ID=...
 *
 * Loads with `lazyOnload` so it does not block first paint. Official embed pattern
 * matches [Next.js Script docs](https://nextjs.org/docs/app/api-reference/components/script).
 */
export function TawkWidget() {
  const propertyId = process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID?.trim();
  const widgetId = process.env.NEXT_PUBLIC_TAWK_WIDGET_ID?.trim();
  if (!propertyId || !widgetId) {
    return null;
  }

  return (
    <Script
      id="tawk-to"
      strategy="lazyOnload"
      src={`https://embed.tawk.to/${propertyId}/${widgetId}`}
    />
  );
}

import { publicEnv } from "@/lib/env";

/**
 * Single host (scheme + host[:port]) for the entire public site.
 *
 * Marketing (B2B / property owners), booking (B2C / guests) and legal pages
 * all live under the SAME origin in clean, SEO-friendly paths. The
 * `(marketing)` and `(booking)` folders in `app/[locale]/` are Next.js
 * **route groups** — they only swap the layout (header / footer / UI),
 * never the URL.
 *
 * Production:  https://messinianstays.gr
 * Local dev:   http://localhost:3000
 */
export const SITE_ORIGIN = publicEnv.NEXT_PUBLIC_SITE_URL;

function joinPath(path: string): string {
  if (!path) return "";
  return path.startsWith("/") ? path : `/${path}`;
}

/** Build an absolute, locale-prefixed URL into the public site. */
export function siteUrl(locale: string, path = ""): string {
  return `${SITE_ORIGIN}/${locale}${joinPath(path)}`;
}

/**
 * Alias of {@link siteUrl}. Kept so existing callers (`marketingUrl(...)`,
 * `bookingUrl(...)`) keep working under the new single-host architecture
 * without a sweeping rename.
 */
export const marketingUrl = siteUrl;

/** @see {@link marketingUrl} */
export const bookingUrl = siteUrl;

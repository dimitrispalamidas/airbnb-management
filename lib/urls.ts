import { publicEnv } from "@/lib/env";

/**
 * Origin (scheme + host[:port]) for the marketing surface (B2B / property owners).
 *
 * Production:  https://www.<domain>
 * Local dev:   http://localhost:3000
 */
export const MARKETING_ORIGIN = publicEnv.NEXT_PUBLIC_MARKETING_ORIGIN;

/**
 * Origin (scheme + host[:port]) for the booking surface (B2C / guests).
 *
 * Production:  https://book.<domain>
 * Local dev:   http://book.localhost:3000
 */
export const BOOKING_ORIGIN = publicEnv.NEXT_PUBLIC_BOOKING_ORIGIN;

/** Internal namespaces in the App Router that proxy.ts rewrites into. */
export const SURFACE_NAMESPACES = ["marketing", "booking"] as const;
export type SurfaceNamespace = (typeof SURFACE_NAMESPACES)[number];

function joinPath(path: string): string {
  if (!path) return "";
  return path.startsWith("/") ? path : `/${path}`;
}

/** Build an absolute URL into the marketing surface (e.g. owners landing). */
export function marketingUrl(locale: string, path = ""): string {
  return `${MARKETING_ORIGIN}/${locale}${joinPath(path)}`;
}

/** Build an absolute URL into the booking surface (e.g. property listing). */
export function bookingUrl(locale: string, path = ""): string {
  return `${BOOKING_ORIGIN}/${locale}${joinPath(path)}`;
}

/**
 * Resolve which surface a given hostname belongs to.
 * Used by proxy.ts to pick the rewrite namespace.
 */
export function surfaceForHost(host: string | null | undefined): SurfaceNamespace {
  const h = (host ?? "").toLowerCase();
  if (h.startsWith("book.")) return "booking";
  return "marketing";
}

/**
 * OTA / channel brand logos used across the marketing site (LogoCloud, TrustStrip).
 *
 * Source of authentic SVGs: official press kits via Wikimedia Commons.
 *  - Airbnb       — `Airbnb_Logo_Bélo.svg`     (Bélo + wordmark, public domain)
 *  - Booking.com  — `Booking.com_logo.svg`     (public domain - simple shapes)
 *  - Vrbo         — `Vrbo.svg`                 (CC BY-SA 4.0, vectorized)
 *  - Expedia      — `Expedia_2012_logo.svg`    (public domain - simple shapes)
 *  - Tripadvisor  — `TripAdvisor_Logo.svg`     (public domain - horizontal lockup)
 *  - HomeToGo     — `HomeToGo_logo_2024.svg`   (public domain - 2024 rebrand)
 *
 * Dimensions per logo are tuned so each renders at roughly the same visual
 * weight while preserving the original aspect ratio. HomeToGo's 2-row layout
 * needs more height than the others.
 */

export type OtaLogo = {
  readonly id: string;
  readonly src: string;
  readonly label: string;
  readonly w: number;
  readonly h: number;
};

export const OTA_LOGOS: readonly OtaLogo[] = [
  { id: "airbnb", src: "/logos/airbnb.svg", label: "Airbnb", w: 80, h: 26 },
  { id: "booking", src: "/logos/booking.svg", label: "Booking.com", w: 130, h: 22 },
  { id: "vrbo", src: "/logos/vrbo.svg", label: "Vrbo", w: 72, h: 24 },
  { id: "expedia", src: "/logos/expedia.svg", label: "Expedia", w: 88, h: 26 },
  { id: "tripadvisor", src: "/logos/tripadvisor.svg", label: "Tripadvisor", w: 120, h: 26 },
  { id: "hometogo", src: "/logos/hometogo.svg", label: "HomeToGo", w: 72, h: 40 },
] as const;

// Subset used by the public `LogoCloud` ("available on every major platform").
// Booking.com first because it dominates the Greek/EU short-term rental market.
export const LOGO_CLOUD_LOGOS: readonly OtaLogo[] = [
  OTA_LOGOS[1], // Booking.com
  OTA_LOGOS[0], // Airbnb
  OTA_LOGOS[2], // Vrbo
  OTA_LOGOS[3], // Expedia
  OTA_LOGOS[4], // Tripadvisor
  OTA_LOGOS[5], // HomeToGo
] as const;

import type { SVGProps } from "react";

/* ───── Individual channel SVG logos (simplified, brand-accurate wordmarks) ───── */

function AirbnbLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 102 30" fill="none" {...props}>
      {/* Airbnb rautenblume symbol + wordmark */}
      <path
        d="M12.1 22.9c-1.2-1.5-1.9-3.5-1.9-5.9 0-3.2 1-6.3 2.7-9 1.1-1.7 2.2-2.9 3.1-3.6.9.7 2 1.9 3.1 3.6 1.7 2.7 2.7 5.8 2.7 9 0 2.4-.7 4.4-1.9 5.9a4.2 4.2 0 0 1-7.8 0Zm3.9 2.8c.8 0 1.5-.3 2.1-.8 2-2.1 3-5.2 3-7.9 0-3.6-1.1-7-3.1-9.8C16.9 5.7 15.7 4.4 15 4l-.2-.1h-.4a13.5 13.5 0 0 0-4.1 4.2C8.4 10.9 7.4 14.3 7.4 18c0 2.7 1 5.8 3 7.9.6.5 1.3.8 2.1.8h3.5Z"
        fill="#FF385C"
      />
      <text x="30" y="21" fontFamily="Cereal, Arial, sans-serif" fontWeight="600" fontSize="14" fill="currentColor">airbnb</text>
    </svg>
  );
}

function BookingLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 28" fill="none" {...props}>
      <rect x="0" y="4" width="20" height="20" rx="4" fill="#003580" />
      <text x="0" y="18" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="white" dx="5">B.</text>
      <text x="26" y="19" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="currentColor">Booking.com</text>
    </svg>
  );
}

function VrboLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 70 28" fill="none" {...props}>
      <text x="0" y="20" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="18" fill="#00828F" letterSpacing="-0.5">vrbo</text>
    </svg>
  );
}

function ExpediaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 28" fill="none" {...props}>
      <circle cx="14" cy="14" r="10" fill="#FBCC33" />
      <circle cx="14" cy="14" r="6" fill="#FFF" />
      <circle cx="14" cy="14" r="3" fill="#E31837" />
      <text x="30" y="19" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="currentColor">expedia</text>
    </svg>
  );
}

function TripAdvisorLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 130 28" fill="none" {...props}>
      <circle cx="10" cy="14" r="8" fill="#34E0A1" />
      <circle cx="10" cy="14" r="4" fill="#000" />
      <circle cx="10" cy="14" r="2" fill="#FFF" />
      <text x="24" y="19" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="13" fill="currentColor">TripAdvisor</text>
    </svg>
  );
}

function HomeToGoLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 90 28" fill="none" {...props}>
      <text x="0" y="20" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="14" fill="#FF4B00">HomeToGo</text>
    </svg>
  );
}

function PlumGuideLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 28" fill="none" {...props}>
      <circle cx="10" cy="14" r="8" fill="#4A154B" />
      <text x="24" y="19" fontFamily="Georgia, serif" fontWeight="700" fontSize="13" fill="currentColor">Plum Guide</text>
    </svg>
  );
}

function MarriottLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 110 28" fill="none" {...props}>
      <text x="0" y="20" fontFamily="Times New Roman, serif" fontWeight="700" fontSize="13" fill="#C41230" letterSpacing="0.5">MARRIOTT</text>
      <text x="0" y="27" fontFamily="Arial, sans-serif" fontWeight="400" fontSize="7" fill="currentColor" letterSpacing="1">HOMES &amp; VILLAS</text>
    </svg>
  );
}

export const OTA_LOGOS = [
  { id: "airbnb", Component: AirbnbLogo, label: "Airbnb", w: 90 },
  { id: "booking", Component: BookingLogo, label: "Booking.com", w: 120 },
  { id: "vrbo", Component: VrboLogo, label: "Vrbo", w: 60 },
  { id: "expedia", Component: ExpediaLogo, label: "Expedia", w: 95 },
  { id: "tripadvisor", Component: TripAdvisorLogo, label: "TripAdvisor", w: 125 },
  { id: "hometogo", Component: HomeToGoLogo, label: "HomeToGo", w: 90 },
  { id: "plum", Component: PlumGuideLogo, label: "Plum Guide", w: 100 },
  { id: "marriott", Component: MarriottLogo, label: "Marriott Homes", w: 110 },
] as const;

import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";

const CHANNELS = [
  "Airbnb",
  "Booking.com",
  "Vrbo",
  "Expedia",
  "TripAdvisor",
  "HomeToGo",
  "Plum Guide",
  "Marriott Homes",
];

export async function TrustStrip() {
  const t = await getTranslations("marketing.trust");
  // Repeat list for seamless marquee loop
  const loop = [...CHANNELS, ...CHANNELS];

  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-background)]">
      <div className="container-prose flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between md:py-12">
        <div className="flex items-center gap-3 md:max-w-xs">
          <span className="icon-chip flex-shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">{t("aade")}</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">
              {t("channels")}
            </p>
          </div>
        </div>

        <div className="marquee flex-1">
          <div className="marquee-track">
            {loop.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="text-lg font-semibold tracking-tight text-[var(--color-foreground)]/40 transition-colors hover:text-[var(--color-foreground)]"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { OTA_LOGOS } from "./ota-logos";

export async function TrustStrip() {
  const t = await getTranslations("marketing.trust");
  const loop = [...OTA_LOGOS, ...OTA_LOGOS];

  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-background)]">
      <div className="container-prose flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between md:py-12">
        {/* Trust badge */}
        <div className="flex items-center gap-3 md:max-w-xs flex-shrink-0">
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

        {/* Logo marquee */}
        <div className="marquee flex-1 overflow-hidden">
          <div className="marquee-track">
            {loop.map(({ id, src, label, w, h }, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${id}-${i}`}
                src={src}
                alt={label}
                width={w}
                height={h}
                loading="lazy"
                decoding="async"
                className="mx-6 inline-block opacity-50 grayscale transition-all duration-200 hover:opacity-100 hover:grayscale-0"
                style={{ height: h, width: "auto" }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

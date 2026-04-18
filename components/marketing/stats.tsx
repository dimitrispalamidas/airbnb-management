import { getTranslations } from "next-intl/server";
import { StatsGrid } from "./stats-grid";

// numeric config to drive animated counters
const STAT_CONFIG = [
  { key: "properties", prefix: "", value: 47, suffix: "+", decimals: 0 },
  { key: "occupancy", prefix: "", value: 78, suffix: "%", decimals: 0 },
  { key: "rating", prefix: "", value: 4.9, suffix: "★", decimals: 1 },
  { key: "uplift", prefix: "+", value: 34, suffix: "%", decimals: 0 },
] as const;

export async function StatsSection() {
  const t = await getTranslations("marketing.stats");

  const stats = STAT_CONFIG.map((cfg) => ({
    prefix: cfg.prefix,
    value: cfg.value,
    suffix: cfg.suffix,
    decimals: cfg.decimals,
    label: t(`items.${cfg.key}.label`),
  }));

  return (
    <section className="section-tight bg-[var(--color-foreground)] text-[var(--color-background)]">
      <div className="container-prose">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker mb-3 !text-[var(--color-accent)]">
              {t("kicker")}
            </p>
            <h2 className="display-2 max-w-xl !text-[var(--color-background)]">
              {t("title")}
            </h2>
          </div>
        </div>

        <StatsGrid stats={stats} />
      </div>
    </section>
  );
}

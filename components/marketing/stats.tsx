import { getTranslations } from "next-intl/server";

const KEYS = ["properties", "occupancy", "rating", "uplift"] as const;

export async function StatsSection() {
  const t = await getTranslations("marketing.stats");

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

        <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {KEYS.map((k) => (
            <div
              key={k}
              className="bg-[var(--color-foreground)] p-6 md:p-8"
            >
              <p className="text-5xl font-semibold tracking-tight text-[var(--color-accent)] md:text-6xl">
                {t(`items.${k}.value`)}
              </p>
              <p className="mt-3 text-sm text-white/70">
                {t(`items.${k}.label`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import {
  Camera,
  Megaphone,
  Sparkles,
  HeartHandshake,
  Scale,
  LineChart,
} from "lucide-react";

const ICONS = {
  listing: Camera,
  marketing: Megaphone,
  operations: Sparkles,
  guest: HeartHandshake,
  legal: Scale,
  tech: LineChart,
} as const;

const KEYS = ["listing", "marketing", "operations", "guest", "legal", "tech"] as const;

export async function Services() {
  const t = await getTranslations("home.services");

  return (
    <section className="bg-[var(--color-background)]">
      <div className="container-prose py-24 md:py-32">
        <div className="max-w-2xl">
          <p className="kicker">{t("kicker")}</p>
          <h2 className="editorial-h2 mt-3">{t("title")}</h2>
          <p className="mt-5 text-base leading-relaxed text-[var(--color-muted-foreground)] md:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-border)] md:grid-cols-2 lg:grid-cols-3">
          {KEYS.map((key) => {
            const Icon = ICONS[key];
            return (
              <article
                key={key}
                className="flex flex-col gap-5 bg-[var(--color-card)] p-8 transition-colors hover:bg-[var(--color-muted)]"
              >
                <Icon
                  className="h-8 w-8 text-[var(--color-primary)]"
                  strokeWidth={1.4}
                  aria-hidden
                />
                <div>
                  <h3 className="font-serif text-2xl tracking-tight">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {t(`items.${key}.desc`)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

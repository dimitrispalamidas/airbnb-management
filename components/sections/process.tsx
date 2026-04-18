import { getTranslations } from "next-intl/server";

const STEPS = ["evaluate", "onboard", "operate", "report"] as const;

export async function Process() {
  const t = await getTranslations("home.process");

  return (
    <section className="bg-[var(--color-foreground)] text-[var(--color-background)]">
      <div className="container-prose py-24 md:py-32">
        <div className="max-w-2xl">
          <p className="kicker text-white/60">{t("kicker")}</p>
          <h2 className="editorial-h2 mt-3 text-[var(--color-background)]">
            {t("title")}
          </h2>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((key) => (
            <li
              key={key}
              className="border-t border-white/15 pt-6"
            >
              <h3 className="font-serif text-xl tracking-tight text-[var(--color-background)]">
                {t(`steps.${key}.title`)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {t(`steps.${key}.desc`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

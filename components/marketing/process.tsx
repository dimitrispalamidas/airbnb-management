import { getTranslations } from "next-intl/server";

const STEPS = ["evaluate", "onboard", "operate"] as const;

export async function ProcessSection() {
  const t = await getTranslations("marketing.process");

  return (
    <section className="section surface-warm">
      <div className="container-prose">
        <div className="mb-12 max-w-3xl">
          <p className="kicker mb-4">{t("kicker")}</p>
          <h2 className="display-2 text-balance">{t("title")}</h2>
        </div>

        <div className="relative grid gap-6 md:grid-cols-3">
          {/* connector line */}
          <div
            aria-hidden
            className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-[var(--color-accent)]/40 to-transparent md:block"
          />
          {STEPS.map((step) => (
            <div
              key={step}
              className="relative flex flex-col gap-4 rounded-2xl bg-[var(--color-background)] p-6 shadow-[var(--shadow-soft)] md:p-7"
            >
              <span className="text-5xl font-semibold tracking-tight text-[var(--color-accent)]">
                {t(`steps.${step}.number`)}
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">
                  {t(`steps.${step}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {t(`steps.${step}.desc`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

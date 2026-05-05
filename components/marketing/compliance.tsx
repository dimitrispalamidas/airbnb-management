import { getTranslations } from "next-intl/server";
import { CheckCircle2, ShieldCheck } from "lucide-react";

const ITEMS = [
  "registry",
  "mydata",
  "city",
  "vat",
  "reports",
  "contract",
] as const;

export async function ComplianceSection() {
  const t = await getTranslations("marketing.compliance");

  return (
    <section className="section surface-cool">
      <div className="container-prose">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="kicker mb-4">{t("kicker")}</p>
            <h2 className="display-2 text-balance">{t("title")}</h2>
            <p className="lead mt-5">{t("subtitle")}</p>

            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-[var(--color-foreground)]/15 bg-[var(--color-background)] px-5 py-3">
              <span className="icon-chip">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="text-left">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  {t("badgeKicker")}
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {t("badgeValue")}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ul className="grid gap-3 sm:grid-cols-2">
              {ITEMS.map((key) => (
                <li
                  key={key}
                  className="flex items-start gap-3 rounded-xl bg-[var(--color-background)] p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--color-accent-deep)]" />
                  <span className="text-sm leading-snug">
                    {t(`items.${key}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

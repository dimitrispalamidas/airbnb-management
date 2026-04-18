import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Lock,
  TrendingUp,
} from "lucide-react";

const BULLETS = [
  { key: "live", icon: TrendingUp },
  { key: "payouts", icon: CreditCard },
  { key: "calendar", icon: Calendar },
  { key: "block", icon: Lock },
] as const;

export async function DashboardPreview() {
  const t = await getTranslations("marketing.dashboard");

  return (
    <section className="section">
      <div className="container-prose">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: copy */}
          <div className="lg:col-span-5">
            <p className="kicker mb-4">{t("kicker")}</p>
            <h2 className="display-2 text-balance">{t("title")}</h2>
            <p className="lead mt-5">{t("subtitle")}</p>

            <ul className="mt-8 space-y-4">
              {BULLETS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-start gap-3">
                  <span className="icon-chip flex-shrink-0">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="pt-1.5 text-sm font-medium">
                    {t(`bullets.${key}`)}
                  </span>
                </li>
              ))}
            </ul>

            <Button asChild variant="primary" size="md" className="mt-8">
              <Link href="/contact">
                {t("cta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Right: dashboard mockup */}
          <div className="lg:col-span-7">
            <div className="relative">
              <div
                aria-hidden
                className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-[var(--color-accent-soft)] via-transparent to-transparent blur-2xl"
              />

              <div className="card-float overflow-hidden p-0">
                {/* mock window chrome */}
                <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-3 text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    owner.messinianstays.com
                  </span>
                </div>

                {/* dashboard body */}
                <div className="grid gap-4 p-5 md:grid-cols-3">
                  {/* big metric */}
                  <div className="md:col-span-3">
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Έσοδα Οκτωβρίου 2025
                    </p>
                    <p className="mt-1 text-4xl font-semibold tabular-nums">
                      €4.820
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[var(--color-tint-mint)] px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <TrendingUp className="h-3 w-3" />
                      +18% vs Σεπτ
                    </div>
                    {/* fake chart */}
                    <div className="mt-4 flex h-24 items-end gap-1.5 rounded-xl bg-[var(--color-muted)] p-3">
                      {[40, 55, 48, 62, 70, 58, 72, 80, 68, 88, 92, 78, 85, 95].map((h, i) => (
                        <div
                          key={i}
                          style={{ height: `${h}%` }}
                          className="flex-1 rounded-t bg-[var(--color-accent)] opacity-70"
                        />
                      ))}
                    </div>
                  </div>

                  {/* metric tiles */}
                  <div className="rounded-xl border border-[var(--color-border)] p-4">
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Πληρότητα
                    </p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">
                      82%
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--color-border)] p-4">
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      ADR
                    </p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">
                      €124
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--color-border)] p-4">
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Reviews
                    </p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">
                      4.94 ★
                    </p>
                  </div>

                  {/* fake bookings list */}
                  <div className="md:col-span-3 rounded-xl border border-[var(--color-border)] p-4">
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
                      Επερχόμενες κρατήσεις
                    </p>
                    <ul className="space-y-2.5">
                      {[
                        { g: "Anna L.", d: "23-27 Οκτ", a: "€520", c: "Airbnb" },
                        { g: "Marc D.", d: "30 Οκτ - 3 Νοε", a: "€640", c: "Booking" },
                        { g: "Sofia P.", d: "8-12 Νοε", a: "€480", c: "Direct" },
                      ].map((row, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            <span className="font-medium">{row.g}</span>
                            <span className="text-[var(--color-muted-foreground)]">
                              · {row.d}
                            </span>
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="text-xs text-[var(--color-muted-foreground)]">
                              {row.c}
                            </span>
                            <span className="font-semibold tabular-nums">
                              {row.a}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RevenueCalculator } from "./revenue-calculator";
import { ArrowRight, Sparkles, ShieldCheck, Star, Check } from "lucide-react";

export async function MarketingHero() {
  const t = await getTranslations("marketing");
  const tCommon = await getTranslations("common");

  const calculatorLabels = {
    title: t("calculator.title"),
    subtitle: t("calculator.subtitle"),
    regionLabel: t("calculator.regionLabel"),
    sqmLabel: t("calculator.sqmLabel"),
    typeLabel: t("calculator.typeLabel"),
    qualityLabel: t("calculator.qualityLabel"),
    estimatedAnnual: t("calculator.estimatedAnnual"),
    estimatedOccupancy: t("calculator.estimatedOccupancy"),
    estimatedAdr: t("calculator.estimatedAdr"),
    disclaimer: t("calculator.disclaimer"),
    cta: t("calculator.cta"),
    regions: {
      kalamata: t("calculator.regions.kalamata"),
      stoupa: t("calculator.regions.stoupa"),
      kardamyli: t("calculator.regions.kardamyli"),
      koroni: t("calculator.regions.koroni"),
      pylos: t("calculator.regions.pylos"),
      finikounta: t("calculator.regions.finikounta"),
      other: t("calculator.regions.other"),
    },
    types: {
      studio: t("calculator.types.studio"),
      apartment: t("calculator.types.apartment"),
      maisonette: t("calculator.types.maisonette"),
      villa: t("calculator.types.villa"),
    },
    qualities: {
      basic: t("calculator.qualities.basic"),
      premium: t("calculator.qualities.premium"),
      luxury: t("calculator.qualities.luxury"),
    },
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 mesh-bg opacity-80" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-50" aria-hidden />

      <div className="container-prose relative pt-14 pb-20 md:pt-20 md:pb-28 lg:pt-24">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: copy */}
          <div className="lg:col-span-7">
            <Badge
              variant="secondary"
              className="mb-6 border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] text-[var(--color-accent-deep)]"
            >
              <Sparkles data-icon="inline-start" />
              {t("hero.badge")}
            </Badge>

            <h1 className="display-1 text-balance">
              {t("hero.title")}{" "}
              <span className="text-[var(--color-accent-deep)]">
                {t("hero.titleAccent")}
              </span>
            </h1>

            <p className="lead mt-6 max-w-xl">{t("hero.subtitle")}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-7">
                <Link href="/contact">
                  {t("hero.ctaPrimary")}
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-7">
                <Link href="/services">{t("hero.ctaSecondary")}</Link>
              </Button>
            </div>

            {/* Feature chips */}
            <ul className="mt-8 flex flex-col gap-2">
              {(["chip1", "chip2", "chip3"] as const).map((key) => (
                <li key={key} className="flex items-center gap-2.5 text-sm text-[var(--color-foreground)]">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/10">
                    <Check className="h-3 w-3 text-[var(--color-accent)]" />
                  </span>
                  {t(`hero.${key}`)}
                </li>
              ))}
            </ul>

            {/* Trust micro-row */}
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[var(--color-muted-foreground)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--color-accent-deep)]" />
                {t("hero.trustChip")}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[var(--color-accent)] text-[var(--color-accent)]"
                    />
                  ))}
                </span>
                <span className="font-medium text-[var(--color-foreground)]">
                  4.9/5
                </span>
                <span>{tCommon("guests")}</span>
              </span>
            </div>
          </div>

          {/* Right: calculator */}
          <div className="lg:col-span-5">
            <RevenueCalculator labels={calculatorLabels} ctaHref="/contact" />
          </div>
        </div>
      </div>
    </section>
  );
}

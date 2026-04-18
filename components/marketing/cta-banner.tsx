import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { publicEnv } from "@/lib/env";
import { ArrowRight, PhoneCall } from "lucide-react";

export async function CtaBanner() {
  const t = await getTranslations("marketing.ctaBanner");

  return (
    <section className="section-tight">
      <div className="container-prose">
        <div className="relative overflow-hidden rounded-[2rem] bg-[var(--color-foreground)] p-8 text-[var(--color-background)] md:p-14 lg:p-16">
          <div
            aria-hidden
            className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[var(--color-accent)] opacity-30 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative grid gap-8 md:grid-cols-2 md:items-end">
            <div>
              <p className="kicker mb-4 !text-[var(--color-accent)]">
                {t("kicker")}
              </p>
              <h2 className="display-2 !text-[var(--color-background)]">
                {t("title")}
              </h2>
              <p className="lead mt-4 !text-white/70">{t("subtitle")}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <Button asChild variant="accent" size="lg">
                <Link href="/contact">
                  {t("ctaPrimary")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="!border-white/30 !text-white hover:!bg-white/10">
                <a href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}>
                  <PhoneCall className="h-4 w-4" />
                  {t("ctaSecondary")}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

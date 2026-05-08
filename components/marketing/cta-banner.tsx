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
        <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-primary-foreground md:p-14 lg:p-16">
          <div
            aria-hidden
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-foreground/8 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl"
          />

          <div className="relative grid gap-8 md:grid-cols-2 md:items-end">
            <div>
              <p className="kicker mb-4 !text-primary-foreground/60">
                {t("kicker")}
              </p>
              <h2 className="display-2 text-primary-foreground">{t("title")}</h2>
              <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-primary-foreground/70 md:text-lg">
                {t("subtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <Button
                asChild
                size="lg"
                className="rounded-full px-7 bg-primary-foreground text-primary shadow-sm hover:bg-primary-foreground/90"
              >
                <Link href="/contact">
                  {t("ctaPrimary")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full px-7 border-primary-foreground/35 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                <a
                  href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                >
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

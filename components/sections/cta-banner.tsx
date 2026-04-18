import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export async function CtaBanner() {
  const t = await getTranslations("home.ctaBanner");

  return (
    <section className="bg-[var(--color-background)]">
      <div className="container-prose py-20">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary)] px-8 py-16 text-[var(--color-primary-foreground)] md:px-16 md:py-24">
          <div className="absolute inset-y-0 right-0 -z-0 w-1/2 bg-[radial-gradient(ellipse_at_right,white_0%,transparent_60%)] opacity-15" />
          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="editorial-h2 text-[var(--color-primary-foreground)]">
                {t("title")}
              </h2>
              <p className="mt-4 text-base text-white/85 md:text-lg">
                {t("subtitle")}
              </p>
            </div>
            <Button asChild size="lg" variant="accent">
              <Link href="/contact">
                {t("cta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

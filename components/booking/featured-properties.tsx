import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/public/property-card";
import { listFeaturedProperties } from "@/lib/queries/properties";
import { ArrowRight } from "lucide-react";

export async function FeaturedProperties() {
  const t = await getTranslations();
  const properties = await listFeaturedProperties(3);

  if (properties.length === 0) return null;

  return (
    <section className="bg-[var(--color-background)]">
      <div className="container-prose py-24 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="kicker">{t("home.featured.kicker")}</p>
            <h2 className="editorial-h2 mt-3">{t("home.featured.title")}</h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--color-muted-foreground)] md:text-lg">
              {t("home.featured.subtitle")}
            </p>
          </div>
          <Button asChild variant="link" size="default">
            <Link href="/properties" className="!p-0">
              {t("common.viewAll")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

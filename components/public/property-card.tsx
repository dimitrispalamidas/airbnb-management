import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { BedDouble, Bath, Users } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { publicImageUrl } from "@/lib/storage";
import { localizedField, type PropertyListItem } from "@/lib/queries/properties";
import { formatCurrencyEUR } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80";

export function PropertyCard({ property }: { property: PropertyListItem }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");

  const name = localizedField(property.name, locale, property.slug);
  const subtitle = localizedField(
    property.short_description,
    locale,
    property.city,
  );
  const cover = property.cover
    ? publicImageUrl(property.cover.storage_path)
    : FALLBACK_IMG;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

  return (
    <Link href={`/properties/${property.slug}`} className="group block">
      <Card className="gap-0 overflow-hidden ring-foreground/5 transition-all group-hover:ring-foreground/15 group-hover:shadow-lg">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={cover}
            alt={localizedField(property.cover?.alt, locale, name)}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <Badge
              variant="secondary"
              className="bg-background/90 text-foreground backdrop-blur"
            >
              {property.city}
            </Badge>
            <Badge
              variant="default"
              className="bg-foreground text-background"
            >
              {t("from")} {formatCurrencyEUR(property.base_price_eur, localeCode)}
            </Badge>
          </div>
        </div>
        <CardContent className="px-1 pt-4 pb-1">
          <h3 className="line-clamp-1 font-serif text-2xl tracking-tight text-foreground">
            {name}
          </h3>
          <p className="mt-1.5 line-clamp-1 text-sm text-muted-foreground">
            {subtitle}
          </p>
          <ul className="mt-4 flex items-center gap-5 text-xs text-muted-foreground">
            <li className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {property.max_guests}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4" /> {property.bedrooms}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4" /> {property.bathrooms}
            </li>
          </ul>
        </CardContent>
      </Card>
    </Link>
  );
}

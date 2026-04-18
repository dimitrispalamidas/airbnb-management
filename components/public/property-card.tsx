import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { publicImageUrl } from "@/lib/storage";
import { localizedField, type PropertyListItem } from "@/lib/queries/properties";
import { formatCurrencyEUR } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";
import { BedDouble, Bath, Users } from "lucide-react";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80";

export function PropertyCard({ property }: { property: PropertyListItem }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");

  const name = localizedField(property.name, locale, property.slug);
  const subtitle = localizedField(property.short_description, locale, property.city);
  const cover = property.cover
    ? publicImageUrl(property.cover.storage_path)
    : FALLBACK_IMG;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

  return (
    <Link href={`/properties/${property.slug}`} className="group block">
      <article className="overflow-hidden rounded-2xl bg-[var(--color-card)]">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={cover}
            alt={localizedField(property.cover?.alt, locale, name)}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[var(--color-foreground)] backdrop-blur">
              {property.city}
            </span>
            <span className="rounded-full bg-[var(--color-foreground)] px-3 py-1 text-xs font-medium text-[var(--color-background)]">
              {t("from")} {formatCurrencyEUR(property.base_price_eur, localeCode)}
            </span>
          </div>
        </div>
        <div className="px-1 pb-1 pt-4">
          <h3 className="font-serif text-2xl tracking-tight text-[var(--color-foreground)] line-clamp-1">
            {name}
          </h3>
          <p className="mt-1.5 text-sm text-[var(--color-muted-foreground)] line-clamp-1">
            {subtitle}
          </p>
          <ul className="mt-4 flex items-center gap-5 text-xs text-[var(--color-muted-foreground)]">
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
        </div>
      </article>
    </Link>
  );
}

import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

import { PhotoGallery } from "@/components/public/photo-gallery";
import { AmenityList } from "@/components/public/amenity-list";
import { BookingWidget } from "@/components/public/booking-widget";
import { StaticMap } from "@/components/public/static-map";
import {
  BreadcrumbJsonLd,
  LodgingBusinessJsonLd,
} from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import {
  getPropertyBySlug,
  listPropertySlugs,
  localizedField,
} from "@/lib/queries/properties";
import { publicImageUrl } from "@/lib/storage";
import { bookingUrl } from "@/lib/urls";
import type { Locale } from "@/lib/supabase/types";
import { Bath, BedDouble, MapPin, Maximize2, Users } from "lucide-react";

export async function generateStaticParams() {
  const slugs = await listPropertySlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Not found" };

  const name = localizedField(property.name, locale as Locale, slug);
  const description = localizedField(
    property.short_description,
    locale as Locale,
    property.city,
  );
  const cover =
    property.images.find((i) => i.is_cover) ?? property.images[0];

  return {
    title: name,
    description,
    alternates: {
      canonical: bookingUrl(locale, `/properties/${slug}`),
      languages: {
        el: bookingUrl("el", `/properties/${slug}`),
        en: bookingUrl("en", `/properties/${slug}`),
      },
    },
    openGraph: {
      title: name,
      description,
      type: "website",
      images: cover ? [publicImageUrl(cover.storage_path)] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const t = await getTranslations("properties");
  const tCommon = await getTranslations("common");
  const tNav = await getTranslations("nav");

  const localeKey = locale as Locale;
  const name = localizedField(property.name, localeKey, property.slug);
  const description = localizedField(property.description, localeKey);
  const shortDescription = localizedField(
    property.short_description,
    localeKey,
  );
  const space = localizedField(property.space, localeKey);
  const guestAccess = localizedField(property.guest_access, localeKey);
  const guestInteraction = localizedField(property.guest_interaction, localeKey);
  const neighborhoodOverview = localizedField(property.neighborhood_overview, localeKey);
  const gettingAround = localizedField(property.getting_around, localeKey);
  const otherNotes = localizedField(property.other_notes, localeKey);

  const cancellationKey = {
    flexible: "cancellationFlexible",
    moderate: "cancellationModerate",
    firm_14: "cancellationFirm",
    better_strict_with_grace_period: "cancellationStrict",
    super_strict_30: "cancellationStrict",
    super_strict_60: "cancellationStrict",
  }[property.cancellation_policy ?? ""] ?? null;

  const galleryImages = property.images.map((img) => ({
    src: publicImageUrl(img.storage_path),
    alt: localizedField(img.alt, localeKey, name),
  }));

  return (
    <>
      <LodgingBusinessJsonLd property={property} locale={localeKey} />
      <BreadcrumbJsonLd
        items={[
          { name: tNav("home"), url: `/${locale}` },
          { name: tNav("properties"), url: `/${locale}/properties` },
          { name, url: `/${locale}/properties/${slug}` },
        ]}
      />

      <section className="container-prose pt-8 md:pt-10">
        <div className="mb-3 flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
          <MapPin className="h-3.5 w-3.5" />
          <span>{property.city}{property.area ? ` · ${property.area}` : ""}</span>
        </div>
        <h1 className="editorial-h1">{name}</h1>
        {shortDescription ? (
          <p className="mt-3 max-w-3xl text-base text-[var(--color-muted-foreground)] md:text-lg">
            {shortDescription}
          </p>
        ) : null}
      </section>

      <section className="container-prose mt-8">
        <PhotoGallery images={galleryImages} viewAllLabel={t("amenities")} />
      </section>

      <section className="container-prose mt-12 grid gap-12 pb-24 md:grid-cols-[1fr_360px] md:pb-32">
        <div className="space-y-12">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-[var(--color-border)] pb-8 text-sm text-[var(--color-muted-foreground)]">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4" /> {property.max_guests}{" "}
              {tCommon("guests")}
            </span>
            <span className="inline-flex items-center gap-2">
              <BedDouble className="h-4 w-4" /> {property.bedrooms}{" "}
              {tCommon("bedrooms")}
            </span>
            <span className="inline-flex items-center gap-2">
              <Bath className="h-4 w-4" /> {property.bathrooms}{" "}
              {tCommon("bathrooms")}
            </span>
            {property.size_sqm ? (
              <span className="inline-flex items-center gap-2">
                <Maximize2 className="h-4 w-4" /> {property.size_sqm} m²
              </span>
            ) : null}
          </div>

          <div>
            <h2 className="font-serif text-3xl tracking-tight">
              {t("description")}
            </h2>
            <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
              {description}
            </div>
          </div>

          {space ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("space")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {space}
              </div>
            </div>
          ) : null}

          {guestAccess ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("guestAccess")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {guestAccess}
              </div>
            </div>
          ) : null}

          {guestInteraction ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("guestInteraction")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {guestInteraction}
              </div>
            </div>
          ) : null}

          {property.amenities.length > 0 ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">
                {t("amenities")}
              </h2>
              <div className="mt-6">
                <AmenityList amenities={property.amenities} />
              </div>
            </div>
          ) : null}

          {(property.discount_7_day_pct || property.discount_28_day_pct) ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("discounts")}</h2>
              <ul className="mt-4 space-y-2 text-sm text-[var(--color-muted-foreground)]">
                {property.discount_7_day_pct ? (
                  <li className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--color-primary)]">
                      {property.discount_7_day_pct}% {t("discount7day")}
                    </span>
                  </li>
                ) : null}
                {property.discount_28_day_pct ? (
                  <li className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--color-primary)]">
                      {property.discount_28_day_pct}% {t("discount28day")}
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}

          {neighborhoodOverview ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("neighborhood")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {neighborhoodOverview}
              </div>
            </div>
          ) : null}

          {gettingAround ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("gettingAround")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {gettingAround}
              </div>
            </div>
          ) : null}

          {otherNotes ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("otherNotes")}</h2>
              <div className="prose prose-sm mt-5 max-w-none whitespace-pre-line text-base leading-relaxed text-[var(--color-muted-foreground)]">
                {otherNotes}
              </div>
            </div>
          ) : null}

          {(property.checkin_time_start || property.checkout_time || cancellationKey) ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">{t("houseRules")}</h2>
              <ul className="mt-5 space-y-3 text-sm text-[var(--color-muted-foreground)]">
                {property.checkin_time_start ? (
                  <li className="flex items-center gap-3">
                    <span className="w-36 font-medium text-[var(--color-foreground)]">{t("checkinTime")}</span>
                    <span>{property.checkin_time_start}:00{property.checkin_time_end && property.checkin_time_end !== "NOT_SELECTED" ? ` – ${property.checkin_time_end}:00` : "+"}</span>
                  </li>
                ) : null}
                {property.checkout_time ? (
                  <li className="flex items-center gap-3">
                    <span className="w-36 font-medium text-[var(--color-foreground)]">{t("checkoutTime")}</span>
                    <span>{property.checkout_time}:00</span>
                  </li>
                ) : null}
                {cancellationKey ? (
                  <li className="flex items-start gap-3">
                    <span className="w-36 shrink-0 font-medium text-[var(--color-foreground)]">{t("cancellationPolicy")}</span>
                    <span>{t(cancellationKey as Parameters<typeof t>[0])}</span>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}

          {property.lat && property.lng ? (
            <div>
              <h2 className="font-serif text-3xl tracking-tight">
                {t("location")}
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
                {property.address ?? property.city}
              </p>
              <div className="mt-6">
                <StaticMap
                  lat={property.lat}
                  lng={property.lng}
                  label={property.city}
                />
              </div>
            </div>
          ) : null}

          {(property.airbnb_listing_url || property.booking_listing_url) && (
            <div className="flex flex-wrap items-center gap-2">
              {property.airbnb_listing_url ? (
                <a
                  href={property.airbnb_listing_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Badge variant="outline">View on Airbnb ↗</Badge>
                </a>
              ) : null}
              {property.booking_listing_url ? (
                <a
                  href={property.booking_listing_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Badge variant="outline">View on Booking.com ↗</Badge>
                </a>
              ) : null}
            </div>
          )}
        </div>

        <BookingWidget
          propertyId={property.id}
          basePrice={Number(property.base_price_eur)}
          cleaningFee={Number(property.cleaning_fee_eur)}
          minNights={property.min_nights}
          maxGuests={property.max_guests}
        />
      </section>
    </>
  );
}

import { publicEnv } from "@/lib/env";
import type { PropertyDetail } from "@/lib/queries/properties";
import { localizedField } from "@/lib/queries/properties";
import { publicImageUrl } from "@/lib/storage";
import type { Locale } from "@/lib/supabase/types";

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name: publicEnv.NEXT_PUBLIC_SITE_NAME,
        url: publicEnv.NEXT_PUBLIC_SITE_URL,
        email: publicEnv.NEXT_PUBLIC_COMPANY_EMAIL,
        telephone: publicEnv.NEXT_PUBLIC_COMPANY_PHONE,
        logo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/favicon.ico`,
        sameAs: ["https://instagram.com"],
      }}
    />
  );
}

export function LocalBusinessJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: publicEnv.NEXT_PUBLIC_SITE_NAME,
        url: publicEnv.NEXT_PUBLIC_SITE_URL,
        email: publicEnv.NEXT_PUBLIC_COMPANY_EMAIL,
        telephone: publicEnv.NEXT_PUBLIC_COMPANY_PHONE,
        priceRange: "€€",
        address: {
          "@type": "PostalAddress",
          addressCountry: "GR",
          addressRegion: "Messinia",
          addressLocality: "Kalamata",
        },
        areaServed: [
          { "@type": "AdministrativeArea", name: "Messinia" },
          { "@type": "City", name: "Kalamata" },
        ],
      }}
    />
  );
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: `${publicEnv.NEXT_PUBLIC_SITE_URL}${item.url}`,
        })),
      }}
    />
  );
}

export function LodgingBusinessJsonLd({
  property,
  locale,
}: {
  property: PropertyDetail;
  locale: Locale;
}) {
  const name = localizedField(property.name, locale, property.slug);
  const description = localizedField(property.description, locale);
  const cover = property.images.find((i) => i.is_cover) ?? property.images[0];

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "LodgingBusiness",
        name,
        description,
        url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/${locale}/properties/${property.slug}`,
        image: cover ? publicImageUrl(cover.storage_path) : undefined,
        priceRange: "€€",
        address: {
          "@type": "PostalAddress",
          streetAddress: property.address ?? undefined,
          addressLocality: property.city,
          addressCountry: "GR",
        },
        geo:
          property.lat && property.lng
            ? {
                "@type": "GeoCoordinates",
                latitude: property.lat,
                longitude: property.lng,
              }
            : undefined,
        numberOfRooms: property.bedrooms,
        amenityFeature: property.amenities.map((key) => ({
          "@type": "LocationFeatureSpecification",
          name: key,
        })),
        offers: {
          "@type": "Offer",
          priceCurrency: "EUR",
          price: property.base_price_eur,
          availability: "https://schema.org/InStock",
        },
      }}
    />
  );
}

export function FaqJsonLd({
  items,
}: {
  items: Array<{ q: string; a: string }>;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }}
    />
  );
}

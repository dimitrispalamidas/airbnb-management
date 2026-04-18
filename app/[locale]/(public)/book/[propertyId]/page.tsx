import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { localizedField } from "@/lib/queries/properties";
import { publicImageUrl } from "@/lib/storage";
import { isVivaConfigured } from "@/lib/viva";
import { BookingForm } from "@/components/public/booking-form";
import type { Locale, Property, PropertyImage } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; propertyId: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "booking" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

type SearchParams = {
  check_in?: string;
  check_out?: string;
  guests?: string;
};

export default async function PublicBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; propertyId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale, propertyId } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const localeKey = locale as Locale;

  if (
    !propertyId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      propertyId,
    )
  ) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  const { data: property } = await supabase
    .from("properties")
    .select(
      `*,
       images:property_images(id, storage_path, alt, is_cover, sort_order)`,
    )
    .eq("id", propertyId)
    .eq("status", "active")
    .maybeSingle();

  if (!property) notFound();

  const typed = property as Property & { images?: PropertyImage[] };
  const images = (typed.images ?? []).sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const cover = images.find((i) => i.is_cover) ?? images[0] ?? null;

  const t = await getTranslations({ locale, namespace: "booking" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const tProps = await getTranslations({ locale, namespace: "properties" });

  const sp = await searchParams;
  const name = localizedField(typed.name, localeKey, typed.slug);

  const vivaReady = isVivaConfigured();

  return (
    <section className="container-prose pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="mb-6 text-xs text-[var(--color-muted-foreground)]">
        <Link
          href={`/properties/${typed.slug}`}
          className="underline-offset-4 hover:underline"
        >
          ← {tProps("title")}
        </Link>
      </div>

      <h1 className="editorial-h1">{t("title")}</h1>
      <p className="mt-2 text-base text-[var(--color-muted-foreground)]">
        {name}
      </p>

      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_360px]">
        <BookingForm
          propertyId={typed.id}
          propertySlug={typed.slug}
          basePrice={Number(typed.base_price_eur)}
          cleaningFee={Number(typed.cleaning_fee_eur)}
          minNights={typed.min_nights}
          maxGuests={typed.max_guests}
          locale={localeKey}
          paymentsEnabled={vivaReady}
          initial={{
            check_in: sp.check_in,
            check_out: sp.check_out,
            guests: sp.guests ? Number(sp.guests) : undefined,
          }}
        />

        <aside className="sticky top-24 self-start rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
          {cover ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <Image
                src={publicImageUrl(cover.storage_path)}
                alt={localizedField(cover.alt, localeKey, name)}
                fill
                sizes="360px"
                className="object-cover"
              />
            </div>
          ) : null}
          <p className="mt-4 font-medium">{name}</p>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {typed.city}
            {typed.area ? ` · ${typed.area}` : ""}
          </p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-xs text-[var(--color-muted-foreground)]">
            <div>
              <dt className="opacity-70">{tCommon("guests")}</dt>
              <dd className="text-[var(--color-foreground)]">{typed.max_guests}</dd>
            </div>
            <div>
              <dt className="opacity-70">{tCommon("bedrooms")}</dt>
              <dd className="text-[var(--color-foreground)]">{typed.bedrooms}</dd>
            </div>
            <div>
              <dt className="opacity-70">{tCommon("bathrooms")}</dt>
              <dd className="text-[var(--color-foreground)]">{typed.bathrooms}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

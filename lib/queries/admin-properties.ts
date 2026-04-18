import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ICalFeed,
  PricingRule,
  Property,
  PropertyAmenity,
  PropertyImage,
} from "@/lib/supabase/types";

export type AdminPropertyListItem = Property & {
  cover: PropertyImage | null;
  bookings_count: number;
};

export async function listAdminProperties(): Promise<AdminPropertyListItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("properties")
    .select(`*, images:property_images(*)`)
    .order("created_at", { ascending: false });
  if (!data) return [];

  return data.map((row) => {
    const images = ((row.images ?? []) as PropertyImage[]).sort(
      (a, b) => a.sort_order - b.sort_order,
    );
    const cover =
      images.find((i) => i.is_cover) ??
      images[0] ??
      (row.cover_image_path
        ? ({
            id: "cover-fallback",
            property_id: row.id,
            storage_path: row.cover_image_path,
            alt: { el: "", en: "" },
            sort_order: 0,
            is_cover: true,
            created_at: row.created_at,
          } as PropertyImage)
        : null);
    const { images: _images, ...rest } = row as { images?: PropertyImage[] } & Property;
    void _images;
    return { ...(rest as Property), cover, bookings_count: 0 };
  });
}

export type AdminPropertyDetail = Property & {
  images: PropertyImage[];
  amenities: PropertyAmenity[];
  pricing_rules: PricingRule[];
  ical_feeds: ICalFeed[];
};

export async function getAdminPropertyById(
  id: string,
): Promise<AdminPropertyDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("properties")
    .select(
      `*,
       images:property_images(*),
       amenities:property_amenities(*),
       pricing_rules(*),
       ical_feeds(*)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;

  const images = ((data.images ?? []) as PropertyImage[]).sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const amenities = (data.amenities ?? []) as PropertyAmenity[];
  const pricing_rules = ((data.pricing_rules ?? []) as PricingRule[]).sort(
    (a, b) => a.start_date.localeCompare(b.start_date),
  );
  const ical_feeds = (data.ical_feeds ?? []) as ICalFeed[];

  const {
    images: _i,
    amenities: _a,
    pricing_rules: _p,
    ical_feeds: _f,
    ...rest
  } = data as {
    images?: PropertyImage[];
    amenities?: PropertyAmenity[];
    pricing_rules?: PricingRule[];
    ical_feeds?: ICalFeed[];
  } & Property;
  void _i;
  void _a;
  void _p;
  void _f;

  return {
    ...(rest as Property),
    images,
    amenities,
    pricing_rules,
    ical_feeds,
  };
}

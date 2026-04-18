import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseStaticClient } from "@/lib/supabase/static";
import type { Property, PropertyImage, Locale } from "@/lib/supabase/types";

export type PropertyListItem = Property & {
  cover: PropertyImage | null;
  amenities: string[];
};

export type PropertyDetail = Property & {
  images: PropertyImage[];
  amenities: string[];
};

export type PropertyFilters = {
  city?: string;
  minGuests?: number;
  bedrooms?: number;
};

export const localizedField = (
  value: { el?: string; en?: string } | null | undefined,
  locale: Locale,
  fallback = "",
): string => {
  if (!value || typeof value !== "object") return fallback;
  return value[locale] || value.el || value.en || fallback;
};

export const listProperties = cache(
  async (filters: PropertyFilters = {}): Promise<PropertyListItem[]> => {
    const supabase = await createSupabaseServerClient();

    let query = supabase
      .from("properties")
      .select(
        `*,
        images:property_images(*),
        amenities:property_amenities(amenity_key)`,
      )
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (filters.city) query = query.eq("city", filters.city);
    if (filters.minGuests) query = query.gte("max_guests", filters.minGuests);
    if (filters.bedrooms) query = query.gte("bedrooms", filters.bedrooms);

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((row) => {
      const images = (row.images ?? []) as PropertyImage[];
      const cover = images.find((i) => i.is_cover) ?? images[0] ?? null;
      const amenities = ((row.amenities ?? []) as { amenity_key: string }[])
        .map((a) => a.amenity_key)
        .sort();
      const { images: _images, amenities: _amenities, ...property } = row as {
        images?: PropertyImage[];
        amenities?: { amenity_key: string }[];
      } & Property;
      void _images;
      void _amenities;
      return { ...(property as Property), cover, amenities };
    });
  },
);

export const listFeaturedProperties = cache(
  async (limit = 3): Promise<PropertyListItem[]> => {
    const all = await listProperties();
    return all.slice(0, limit);
  },
);

export const getPropertyBySlug = cache(
  async (slug: string): Promise<PropertyDetail | null> => {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
      .from("properties")
      .select(
        `*,
        images:property_images(*),
        amenities:property_amenities(amenity_key)`,
      )
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();

    if (error || !data) return null;

    const images = ((data.images ?? []) as PropertyImage[]).sort(
      (a, b) => a.sort_order - b.sort_order,
    );
    const amenities = ((data.amenities ?? []) as { amenity_key: string }[])
      .map((a) => a.amenity_key)
      .sort();

    const { images: _i, amenities: _a, ...property } = data as {
      images?: PropertyImage[];
      amenities?: { amenity_key: string }[];
    } & Property;
    void _i;
    void _a;

    return { ...(property as Property), images, amenities };
  },
);

export const listPropertySlugs = cache(async (): Promise<string[]> => {
  const supabase = createSupabaseStaticClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("properties")
    .select("slug")
    .eq("status", "active");
  return (data ?? []).map((r) => r.slug as string);
});

export const listCities = cache(async (): Promise<string[]> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("properties")
    .select("city")
    .eq("status", "active");
  const cities = new Set<string>();
  (data ?? []).forEach((r) => cities.add(r.city as string));
  return Array.from(cities).sort();
});

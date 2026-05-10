"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils";
import { AMENITY_KEYS, type AmenityKey } from "@/lib/amenities";
import type { ICalSource, PropertyStatus } from "@/lib/supabase/types";

export type ActionState = {
  ok: boolean;
  message?: string;
  propertyId?: string;
};

const propertySchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "slug_invalid"),
  status: z.enum(["draft", "active", "paused"]),
  city: z.string().min(1).max(80),
  area: z
    .string()
    .max(80)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  address: z
    .string()
    .max(200)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  lat: z.coerce.number().min(-90).max(90).nullable().optional(),
  lng: z.coerce.number().min(-180).max(180).nullable().optional(),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  beds: z.coerce.number().int().min(0).max(40),
  max_guests: z.coerce.number().int().min(1).max(40),
  size_sqm: z.coerce.number().int().min(0).max(2000).nullable().optional(),
  base_price_eur: z.coerce.number().min(0).max(100000),
  cleaning_fee_eur: z.coerce.number().min(0).max(10000),
  min_nights: z.coerce.number().int().min(1).max(30),
  airbnb_listing_url: z
    .string()
    .max(500)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  booking_listing_url: z
    .string()
    .max(500)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  beds24_room_id: z
    .string()
    .max(50)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  beds24_property_id: z
    .string()
    .max(50)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  name_el: z.string().min(1).max(200),
  name_en: z.string().min(1).max(200),
  short_description_el: z.string().min(1).max(800),
  short_description_en: z.string().min(1).max(800),
  description_el: z.string().min(1).max(8000),
  description_en: z.string().min(1).max(8000),
  space_el: z.string().max(8000).optional().transform((v) => v?.trim() || null),
  space_en: z.string().max(8000).optional().transform((v) => v?.trim() || null),
  neighborhood_overview_el: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  neighborhood_overview_en: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  getting_around_el: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  getting_around_en: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  guest_access_el: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  guest_access_en: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  guest_interaction_el: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  guest_interaction_en: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  other_notes_el: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  other_notes_en: z.string().max(2000).optional().transform((v) => v?.trim() || null),
  extra_person_price_eur: z.coerce.number().min(0).max(1000).nullable().optional(),
  pet_fee_eur: z.coerce.number().min(0).max(1000).nullable().optional(),
  lodging_tax_pct: z.coerce.number().min(0).max(100).nullable().optional(),
  discount_7_day_pct: z.coerce.number().int().min(0).max(100).nullable().optional(),
  discount_28_day_pct: z.coerce.number().int().min(0).max(100).nullable().optional(),
  guests_included: z.coerce.number().int().min(1).max(40).nullable().optional(),
  cancellation_policy: z.string().max(50).optional().transform((v) => v?.trim() || null),
  checkin_type: z.string().max(50).optional().transform((v) => v?.trim() || null),
});

function fromForm(formData: FormData) {
  return {
    slug: String(formData.get("slug") ?? "").trim(),
    status: String(formData.get("status") ?? "draft"),
    city: String(formData.get("city") ?? "").trim(),
    area: formData.get("area") ? String(formData.get("area")) : undefined,
    address: formData.get("address")
      ? String(formData.get("address"))
      : undefined,
    lat: formData.get("lat") ? Number(formData.get("lat")) : null,
    lng: formData.get("lng") ? Number(formData.get("lng")) : null,
    bedrooms: formData.get("bedrooms"),
    bathrooms: formData.get("bathrooms"),
    beds: formData.get("beds"),
    max_guests: formData.get("max_guests"),
    size_sqm: formData.get("size_sqm")
      ? Number(formData.get("size_sqm"))
      : null,
    base_price_eur: formData.get("base_price_eur"),
    cleaning_fee_eur: formData.get("cleaning_fee_eur"),
    min_nights: formData.get("min_nights"),
    airbnb_listing_url: formData.get("airbnb_listing_url")
      ? String(formData.get("airbnb_listing_url"))
      : undefined,
    booking_listing_url: formData.get("booking_listing_url")
      ? String(formData.get("booking_listing_url"))
      : undefined,
    beds24_room_id: formData.get("beds24_room_id")
      ? String(formData.get("beds24_room_id"))
      : undefined,
    beds24_property_id: formData.get("beds24_property_id")
      ? String(formData.get("beds24_property_id"))
      : undefined,
    name_el: String(formData.get("name_el") ?? "").trim(),
    name_en: String(formData.get("name_en") ?? "").trim(),
    short_description_el: String(formData.get("short_description_el") ?? "").trim(),
    short_description_en: String(formData.get("short_description_en") ?? "").trim(),
    description_el: String(formData.get("description_el") ?? "").trim(),
    description_en: String(formData.get("description_en") ?? "").trim(),
    space_el: formData.get("space_el") ? String(formData.get("space_el")) : undefined,
    space_en: formData.get("space_en") ? String(formData.get("space_en")) : undefined,
    neighborhood_overview_el: formData.get("neighborhood_overview_el") ? String(formData.get("neighborhood_overview_el")) : undefined,
    neighborhood_overview_en: formData.get("neighborhood_overview_en") ? String(formData.get("neighborhood_overview_en")) : undefined,
    getting_around_el: formData.get("getting_around_el") ? String(formData.get("getting_around_el")) : undefined,
    getting_around_en: formData.get("getting_around_en") ? String(formData.get("getting_around_en")) : undefined,
    guest_access_el: formData.get("guest_access_el") ? String(formData.get("guest_access_el")) : undefined,
    guest_access_en: formData.get("guest_access_en") ? String(formData.get("guest_access_en")) : undefined,
    guest_interaction_el: formData.get("guest_interaction_el") ? String(formData.get("guest_interaction_el")) : undefined,
    guest_interaction_en: formData.get("guest_interaction_en") ? String(formData.get("guest_interaction_en")) : undefined,
    other_notes_el: formData.get("other_notes_el") ? String(formData.get("other_notes_el")) : undefined,
    other_notes_en: formData.get("other_notes_en") ? String(formData.get("other_notes_en")) : undefined,
    extra_person_price_eur: formData.get("extra_person_price_eur") ? formData.get("extra_person_price_eur") : undefined,
    pet_fee_eur: formData.get("pet_fee_eur") ? formData.get("pet_fee_eur") : undefined,
    lodging_tax_pct: formData.get("lodging_tax_pct") ? formData.get("lodging_tax_pct") : undefined,
    discount_7_day_pct: formData.get("discount_7_day_pct") ? formData.get("discount_7_day_pct") : undefined,
    discount_28_day_pct: formData.get("discount_28_day_pct") ? formData.get("discount_28_day_pct") : undefined,
    guests_included: formData.get("guests_included") ? formData.get("guests_included") : undefined,
    cancellation_policy: formData.get("cancellation_policy") ? String(formData.get("cancellation_policy")) : undefined,
    checkin_type: formData.get("checkin_type") ? String(formData.get("checkin_type")) : undefined,
  };
}

export async function createProperty(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = propertySchema.safeParse(fromForm(formData));
  if (!parsed.success) {
    return { ok: false, message: "validation_error" };
  }
  const v = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("properties")
    .insert({
      slug: v.slug,
      status: v.status as PropertyStatus,
      city: v.city,
      area: v.area,
      address: v.address,
      lat: v.lat,
      lng: v.lng,
      bedrooms: v.bedrooms,
      bathrooms: v.bathrooms,
      beds: v.beds,
      max_guests: v.max_guests,
      size_sqm: v.size_sqm,
      base_price_eur: v.base_price_eur,
      cleaning_fee_eur: v.cleaning_fee_eur,
      min_nights: v.min_nights,
      airbnb_listing_url: v.airbnb_listing_url,
      booking_listing_url: v.booking_listing_url,
      beds24_room_id: v.beds24_room_id,
      beds24_property_id: v.beds24_property_id,
      name: { el: v.name_el, en: v.name_en },
      short_description: {
        el: v.short_description_el,
        en: v.short_description_en,
      },
      description: { el: v.description_el, en: v.description_en },
      space: v.space_el || v.space_en ? { el: v.space_el ?? undefined, en: v.space_en ?? undefined } : null,
      neighborhood_overview: v.neighborhood_overview_el || v.neighborhood_overview_en ? { el: v.neighborhood_overview_el ?? undefined, en: v.neighborhood_overview_en ?? undefined } : null,
      getting_around: v.getting_around_el || v.getting_around_en ? { el: v.getting_around_el ?? undefined, en: v.getting_around_en ?? undefined } : null,
      guest_access: v.guest_access_el || v.guest_access_en ? { el: v.guest_access_el ?? undefined, en: v.guest_access_en ?? undefined } : null,
      guest_interaction: v.guest_interaction_el || v.guest_interaction_en ? { el: v.guest_interaction_el ?? undefined, en: v.guest_interaction_en ?? undefined } : null,
      other_notes: v.other_notes_el || v.other_notes_en ? { el: v.other_notes_el ?? undefined, en: v.other_notes_en ?? undefined } : null,
      extra_person_price_eur: v.extra_person_price_eur ?? null,
      pet_fee_eur: v.pet_fee_eur ?? null,
      lodging_tax_pct: v.lodging_tax_pct ?? null,
      discount_7_day_pct: v.discount_7_day_pct ?? null,
      discount_28_day_pct: v.discount_28_day_pct ?? null,
      guests_included: v.guests_included ?? null,
      cancellation_policy: v.cancellation_policy ?? null,
      checkin_type: v.checkin_type ?? null,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") return { ok: false, message: "slug_exists" };
    return { ok: false, message: "server_error" };
  }

  revalidatePath("/admin/properties");
  redirect(`/admin/properties/${data.id}`);
}

export async function updateProperty(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = propertySchema.safeParse(fromForm(formData));
  if (!parsed.success) return { ok: false, message: "validation_error" };
  const v = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("properties")
    .update({
      slug: v.slug,
      status: v.status as PropertyStatus,
      city: v.city,
      area: v.area,
      address: v.address,
      lat: v.lat,
      lng: v.lng,
      bedrooms: v.bedrooms,
      bathrooms: v.bathrooms,
      beds: v.beds,
      max_guests: v.max_guests,
      size_sqm: v.size_sqm,
      base_price_eur: v.base_price_eur,
      cleaning_fee_eur: v.cleaning_fee_eur,
      min_nights: v.min_nights,
      airbnb_listing_url: v.airbnb_listing_url,
      booking_listing_url: v.booking_listing_url,
      beds24_room_id: v.beds24_room_id,
      beds24_property_id: v.beds24_property_id,
      name: { el: v.name_el, en: v.name_en },
      short_description: {
        el: v.short_description_el,
        en: v.short_description_en,
      },
      description: { el: v.description_el, en: v.description_en },
      space: v.space_el || v.space_en ? { el: v.space_el ?? undefined, en: v.space_en ?? undefined } : null,
      neighborhood_overview: v.neighborhood_overview_el || v.neighborhood_overview_en ? { el: v.neighborhood_overview_el ?? undefined, en: v.neighborhood_overview_en ?? undefined } : null,
      getting_around: v.getting_around_el || v.getting_around_en ? { el: v.getting_around_el ?? undefined, en: v.getting_around_en ?? undefined } : null,
      guest_access: v.guest_access_el || v.guest_access_en ? { el: v.guest_access_el ?? undefined, en: v.guest_access_en ?? undefined } : null,
      guest_interaction: v.guest_interaction_el || v.guest_interaction_en ? { el: v.guest_interaction_el ?? undefined, en: v.guest_interaction_en ?? undefined } : null,
      other_notes: v.other_notes_el || v.other_notes_en ? { el: v.other_notes_el ?? undefined, en: v.other_notes_en ?? undefined } : null,
      extra_person_price_eur: v.extra_person_price_eur ?? null,
      pet_fee_eur: v.pet_fee_eur ?? null,
      lodging_tax_pct: v.lodging_tax_pct ?? null,
      discount_7_day_pct: v.discount_7_day_pct ?? null,
      discount_28_day_pct: v.discount_28_day_pct ?? null,
      guests_included: v.guests_included ?? null,
      cancellation_policy: v.cancellation_policy ?? null,
      checkin_type: v.checkin_type ?? null,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") return { ok: false, message: "slug_exists" };
    return { ok: false, message: "server_error" };
  }

  revalidatePath(`/admin/properties/${id}`);
  revalidatePath("/admin/properties");
  return { ok: true, propertyId: id };
}

export async function deleteProperty(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const admin = createSupabaseAdminClient();
  const { data: imgs } = await admin
    .from("property_images")
    .select("storage_path")
    .eq("property_id", id);
  const paths = (imgs ?? [])
    .map((i) => i.storage_path as string)
    .filter((p) => !!p && !p.startsWith("http"));
  if (paths.length) {
    await admin.storage.from("property-images").remove(paths);
  }
  await admin.from("properties").delete().eq("id", id);
  revalidatePath("/admin/properties");
  redirect("/admin/properties");
}

export async function suggestSlug(
  _prev: { slug: string },
  formData: FormData,
): Promise<{ slug: string }> {
  const v = String(formData.get("name_en") ?? formData.get("name_el") ?? "");
  return { slug: slugify(v) };
}

const amenitiesSchema = z.object({
  amenities: z.array(z.enum(AMENITY_KEYS)),
});

export async function updateAmenities(
  propertyId: string,
  amenities: AmenityKey[],
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = amenitiesSchema.safeParse({ amenities });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  await supabase
    .from("property_amenities")
    .delete()
    .eq("property_id", propertyId);

  if (parsed.data.amenities.length > 0) {
    const rows = parsed.data.amenities.map((a) => ({
      property_id: propertyId,
      amenity_key: a,
    }));
    const { error } = await supabase.from("property_amenities").insert(rows);
    if (error) return { ok: false, message: "server_error" };
  }

  revalidatePath(`/admin/properties/${propertyId}`);
  return { ok: true };
}

const pricingRuleSchema = z
  .object({
    property_id: z.string().uuid(),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    nightly_price_eur: z.coerce.number().min(0).max(100000),
    min_nights: z.coerce.number().int().min(1).max(30).optional(),
  })
  .refine((d) => d.start_date <= d.end_date, {
    path: ["end_date"],
    message: "range_invalid",
  });

export async function addPricingRule(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = pricingRuleSchema.safeParse({
    property_id: formData.get("property_id"),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date"),
    nightly_price_eur: formData.get("nightly_price_eur"),
    min_nights: formData.get("min_nights") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("pricing_rules").insert({
    property_id: parsed.data.property_id,
    start_date: parsed.data.start_date,
    end_date: parsed.data.end_date,
    nightly_price_eur: parsed.data.nightly_price_eur,
    min_nights: parsed.data.min_nights ?? null,
  });
  if (error) return { ok: false, message: "server_error" };

  revalidatePath(`/admin/properties/${parsed.data.property_id}`);
  return { ok: true };
}

export async function deletePricingRule(formData: FormData): Promise<void> {
  await requireRole("staff");
  const id = String(formData.get("id") ?? "");
  const propertyId = String(formData.get("property_id") ?? "");
  if (!id) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("pricing_rules").delete().eq("id", id);
  revalidatePath(`/admin/properties/${propertyId}`);
}

const icalFeedSchema = z.object({
  property_id: z.string().uuid(),
  source: z.enum(["airbnb", "booking", "other"]),
  feed_url: z.string().url().max(800),
  active: z
    .union([z.literal("on"), z.literal("true"), z.literal("false"), z.string()])
    .optional()
    .transform((v) => v === "on" || v === "true"),
});

export async function upsertICalFeed(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = icalFeedSchema.safeParse({
    property_id: formData.get("property_id"),
    source: formData.get("source"),
    feed_url: formData.get("feed_url"),
    active: formData.get("active") ?? "false",
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("ical_feeds").upsert(
    {
      property_id: parsed.data.property_id,
      source: parsed.data.source as ICalSource,
      feed_url: parsed.data.feed_url,
      active: parsed.data.active,
    },
    { onConflict: "property_id,source" },
  );
  if (error) return { ok: false, message: "server_error" };

  revalidatePath(`/admin/properties/${parsed.data.property_id}`);
  return { ok: true };
}

export async function deleteICalFeed(formData: FormData): Promise<void> {
  await requireRole("staff");
  const id = String(formData.get("id") ?? "");
  const propertyId = String(formData.get("property_id") ?? "");
  if (!id) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("ical_feeds").delete().eq("id", id);
  revalidatePath(`/admin/properties/${propertyId}`);
}

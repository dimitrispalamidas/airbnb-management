"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type ActionState = { ok: boolean; message?: string };

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SIZE = 10 * 1024 * 1024;
const BUCKET = "property-images";

function extFromType(type: string): string {
  return (
    {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
    }[type] ?? "jpg"
  );
}

export async function uploadPropertyImages(
  propertyId: string,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const files = formData.getAll("files").filter((v): v is File => v instanceof File);
  if (files.length === 0) return { ok: false, message: "no_files" };

  const admin = createSupabaseAdminClient();

  const { count: existingCount } = await admin
    .from("property_images")
    .select("id", { count: "exact", head: true })
    .eq("property_id", propertyId);
  let order = existingCount ?? 0;

  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return { ok: false, message: "invalid_type" };
    }
    if (file.size > MAX_SIZE) {
      return { ok: false, message: "too_large" };
    }
    const ext = extFromType(file.type);
    const path = `${propertyId}/${crypto.randomUUID()}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const { error: upErr } = await admin.storage
      .from(BUCKET)
      .upload(path, new Uint8Array(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });
    if (upErr) return { ok: false, message: "upload_failed" };

    const { error: insertErr } = await admin.from("property_images").insert({
      property_id: propertyId,
      storage_path: path,
      alt: { el: "", en: "" },
      sort_order: order,
      is_cover: order === 0 && (existingCount ?? 0) === 0,
    });
    if (insertErr) {
      await admin.storage.from(BUCKET).remove([path]);
      return { ok: false, message: "server_error" };
    }
    order += 1;
  }

  await syncCoverImagePath(propertyId);
  revalidatePath(`/admin/properties/${propertyId}`);
  return { ok: true };
}

export async function deletePropertyImage(
  formData: FormData,
): Promise<void> {
  await requireRole("staff");
  const id = String(formData.get("id") ?? "");
  const propertyId = String(formData.get("property_id") ?? "");
  if (!id || !propertyId) return;

  const admin = createSupabaseAdminClient();
  const { data: img } = await admin
    .from("property_images")
    .select("storage_path, is_cover")
    .eq("id", id)
    .single();

  if (img?.storage_path && !img.storage_path.startsWith("http")) {
    await admin.storage.from(BUCKET).remove([img.storage_path]);
  }
  await admin.from("property_images").delete().eq("id", id);

  if (img?.is_cover) {
    const { data: next } = await admin
      .from("property_images")
      .select("id")
      .eq("property_id", propertyId)
      .order("sort_order", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (next?.id) {
      await admin
        .from("property_images")
        .update({ is_cover: true })
        .eq("id", next.id);
    }
  }

  await syncCoverImagePath(propertyId);
  revalidatePath(`/admin/properties/${propertyId}`);
}

const setCoverSchema = z.object({
  property_id: z.string().uuid(),
  image_id: z.string().uuid(),
});

export async function setCoverImage(formData: FormData): Promise<void> {
  await requireRole("staff");
  const parsed = setCoverSchema.safeParse({
    property_id: formData.get("property_id"),
    image_id: formData.get("image_id"),
  });
  if (!parsed.success) return;

  const admin = createSupabaseAdminClient();
  await admin
    .from("property_images")
    .update({ is_cover: false })
    .eq("property_id", parsed.data.property_id);
  await admin
    .from("property_images")
    .update({ is_cover: true })
    .eq("id", parsed.data.image_id);

  await syncCoverImagePath(parsed.data.property_id);
  revalidatePath(`/admin/properties/${parsed.data.property_id}`);
}

const reorderSchema = z.object({
  property_id: z.string().uuid(),
  order: z.array(z.string().uuid()),
});

export async function reorderImages(
  propertyId: string,
  ids: string[],
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = reorderSchema.safeParse({
    property_id: propertyId,
    order: ids,
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const admin = createSupabaseAdminClient();
  for (let i = 0; i < parsed.data.order.length; i += 1) {
    await admin
      .from("property_images")
      .update({ sort_order: i })
      .eq("id", parsed.data.order[i])
      .eq("property_id", parsed.data.property_id);
  }
  revalidatePath(`/admin/properties/${parsed.data.property_id}`);
  return { ok: true };
}

const altSchema = z.object({
  id: z.string().uuid(),
  property_id: z.string().uuid(),
  alt_el: z.string().max(200).optional(),
  alt_en: z.string().max(200).optional(),
});

export async function updateImageAlt(formData: FormData): Promise<ActionState> {
  await requireRole("staff");
  const parsed = altSchema.safeParse({
    id: formData.get("id"),
    property_id: formData.get("property_id"),
    alt_el: formData.get("alt_el") ? String(formData.get("alt_el")) : "",
    alt_en: formData.get("alt_en") ? String(formData.get("alt_en")) : "",
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("property_images")
    .update({
      alt: { el: parsed.data.alt_el ?? "", en: parsed.data.alt_en ?? "" },
    })
    .eq("id", parsed.data.id);
  if (error) return { ok: false, message: "server_error" };
  revalidatePath(`/admin/properties/${parsed.data.property_id}`);
  return { ok: true };
}

async function syncCoverImagePath(propertyId: string) {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("property_images")
    .select("storage_path")
    .eq("property_id", propertyId)
    .eq("is_cover", true)
    .maybeSingle();
  await admin
    .from("properties")
    .update({ cover_image_path: data?.storage_path ?? null })
    .eq("id", propertyId);
}

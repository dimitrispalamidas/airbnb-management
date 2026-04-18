"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CleaningStatus } from "@/lib/supabase/types";

export type ActionState = { ok: boolean; message?: string };

const STATUSES = ["scheduled", "in_progress", "done", "skipped"] as const;

const createSchema = z.object({
  property_id: z.string().uuid(),
  scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  assigned_to: z
    .string()
    .uuid()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  notes: z
    .string()
    .max(1000)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
});

export async function createCleaningTask(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = createSchema.safeParse({
    property_id: formData.get("property_id"),
    scheduled_date: formData.get("scheduled_date"),
    assigned_to: formData.get("assigned_to") || undefined,
    notes: formData.get("notes") ? String(formData.get("notes")) : undefined,
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("cleaning_tasks").insert({
    property_id: parsed.data.property_id,
    scheduled_date: parsed.data.scheduled_date,
    assigned_to: parsed.data.assigned_to ?? null,
    notes: parsed.data.notes,
    status: "scheduled",
  });
  if (error) return { ok: false, message: "server_error" };

  revalidatePath("/admin/tasks");
  return { ok: true };
}

const updateStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES),
});

export async function updateCleaningStatus(formData: FormData): Promise<void> {
  await requireRole("staff");
  const parsed = updateStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("cleaning_tasks")
    .update({ status: parsed.data.status as CleaningStatus })
    .eq("id", parsed.data.id);
  revalidatePath("/admin/tasks");
}

const assignSchema = z.object({
  id: z.string().uuid(),
  assigned_to: z
    .string()
    .uuid()
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export async function assignCleaningTask(formData: FormData): Promise<void> {
  await requireRole("staff");
  const parsed = assignSchema.safeParse({
    id: formData.get("id"),
    assigned_to: formData.get("assigned_to") || undefined,
  });
  if (!parsed.success) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("cleaning_tasks")
    .update({ assigned_to: parsed.data.assigned_to ?? null })
    .eq("id", parsed.data.id);
  revalidatePath("/admin/tasks");
}

export async function deleteCleaningTask(formData: FormData): Promise<void> {
  await requireRole("staff");
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("cleaning_tasks").delete().eq("id", id);
  revalidatePath("/admin/tasks");
}

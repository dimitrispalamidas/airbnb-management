"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { InquiryStatus } from "@/lib/supabase/types";

const STATUSES = ["new", "in_progress", "handled", "spam"] as const;

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES),
});

export async function updateInquiryStatus(formData: FormData): Promise<void> {
  await requireRole("staff");
  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("inquiries")
    .update({ status: parsed.data.status as InquiryStatus })
    .eq("id", parsed.data.id);
  revalidatePath("/admin/inquiries");
}

export async function deleteInquiry(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("inquiries").delete().eq("id", id);
  revalidatePath("/admin/inquiries");
}

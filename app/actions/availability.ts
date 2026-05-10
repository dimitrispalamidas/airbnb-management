"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { pushBlockToBeds24, removeBeds24Block } from "@/lib/beds24";

export type BlockActionState = {
  ok: boolean;
  message?: string;
};

const blockSchema = z
  .object({
    property_id: z.string().uuid(),
    start_date: z.string().min(1),
    end_date: z.string().min(1),
    reason: z.string().optional(),
  })
  .refine((data) => new Date(data.end_date) > new Date(data.start_date), {
    message: "end_before_start",
    path: ["end_date"],
  });

function fromForm(formData: FormData): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    obj[key] = value;
  }
  return obj;
}

export async function blockDates(
  _prev: BlockActionState,
  formData: FormData,
): Promise<BlockActionState> {
  await requireRole("staff");
  const parsed = blockSchema.safeParse(fromForm(formData));
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "invalid" };
  }

  const v = parsed.data;
  const supabase = await createSupabaseServerClient();

  const { data: created, error } = await supabase
    .from("availability_blocks")
    .insert({
      property_id: v.property_id,
      source: "manual",
      start_date: v.start_date,
      end_date: v.end_date,
      summary: v.reason || "Blocked",
    })
    .select("id")
    .single();

  if (error || !created) {
    return { ok: false, message: "server_error" };
  }

  // Push to Beds24 to mirror the block on Airbnb / Booking.com
  const beds24Id = await pushBlockToBeds24({
    blockId: created.id,
    propertyId: v.property_id,
    startDate: v.start_date,
    endDate: v.end_date,
    reason: v.reason,
  });

  if (beds24Id) {
    await supabase
      .from("availability_blocks")
      .update({ beds24_book_id: beds24Id })
      .eq("id", created.id);
  }

  revalidatePath("/admin/calendar");
  return { ok: true };
}

export async function unblockDates(formData: FormData): Promise<void> {
  await requireRole("staff");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createSupabaseServerClient();

  const { data: block } = await supabase
    .from("availability_blocks")
    .select("beds24_book_id")
    .eq("id", id)
    .maybeSingle();

  if (block?.beds24_book_id) {
    await removeBeds24Block(block.beds24_book_id);
  }

  await supabase.from("availability_blocks").delete().eq("id", id);
  revalidatePath("/admin/calendar");
}

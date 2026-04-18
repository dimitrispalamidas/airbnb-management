"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { syncFeed } from "@/lib/ical-sync";
import type { ICalSource } from "@/lib/supabase/types";

export type ActionState = {
  ok: boolean;
  message?: string;
  upserted?: number;
  removed?: number;
};

const schema = z.object({
  feed_id: z.string().uuid(),
});

export async function syncFeedNow(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = schema.safeParse({ feed_id: formData.get("feed_id") });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const admin = createSupabaseAdminClient();
  const { data: feed } = await admin
    .from("ical_feeds")
    .select("id, property_id, source, feed_url")
    .eq("id", parsed.data.feed_id)
    .maybeSingle();

  if (!feed) return { ok: false, message: "not_found" };

  const result = await syncFeed({
    feed_id: feed.id as string,
    property_id: feed.property_id as string,
    source: feed.source as ICalSource,
    feed_url: feed.feed_url as string,
  });

  revalidatePath(`/admin/properties/${feed.property_id}`);
  revalidatePath("/admin/calendar");

  if (!result.ok) {
    return { ok: false, message: result.error ?? "sync_failed" };
  }
  return {
    ok: true,
    upserted: result.upserted,
    removed: result.removed,
  };
}

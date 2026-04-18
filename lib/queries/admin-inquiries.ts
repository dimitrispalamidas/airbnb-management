import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Inquiry, LocalizedText } from "@/lib/supabase/types";

export type InquiryWithProperty = Inquiry & {
  property: { id: string; slug: string; name: LocalizedText } | null;
};

export async function listInquiries(
  status?: "new" | "in_progress" | "handled" | "spam",
): Promise<InquiryWithProperty[]> {
  const supabase = await createSupabaseServerClient();
  let q = supabase
    .from("inquiries")
    .select("*, property:properties(id, slug, name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return ((data ?? []) as unknown as InquiryWithProperty[]).map((row) => ({
    ...row,
    property: Array.isArray(row.property) ? row.property[0] : row.property,
  }));
}

export async function getInquiryCounts(): Promise<
  Record<"new" | "in_progress" | "handled" | "spam", number>
> {
  const supabase = await createSupabaseServerClient();
  const statuses = ["new", "in_progress", "handled", "spam"] as const;
  const counts: Record<string, number> = {};
  await Promise.all(
    statuses.map(async (s) => {
      const { count } = await supabase
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", s);
      counts[s] = count ?? 0;
    }),
  );
  return counts as Record<(typeof statuses)[number], number>;
}

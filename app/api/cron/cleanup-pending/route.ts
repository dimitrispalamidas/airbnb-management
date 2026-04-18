import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function isAuthorized(): Promise<boolean> {
  const secret = serverEnv.CRON_SECRET;
  if (!secret) return false;
  const h = await headers();
  const auth = h.get("authorization") ?? "";
  if (auth === `Bearer ${secret}`) return true;
  return h.get("x-cron-secret") === secret;
}

const PENDING_TTL_MINUTES = 45;

export async function GET() {
  if (!(await isAuthorized())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const supabase = createSupabaseServiceRoleClient();
  const cutoff = new Date(Date.now() - PENDING_TTL_MINUTES * 60_000).toISOString();

  const { data: stale, error } = await supabase
    .from("bookings")
    .select("id, property_id, check_in, check_out")
    .eq("status", "pending")
    .lt("created_at", cutoff);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 },
    );
  }

  let cancelled = 0;
  let blocksRemoved = 0;

  for (const row of stale ?? []) {
    const { error: updateErr } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", row.id);
    if (updateErr) {
      console.warn("[cleanup-pending] failed to cancel booking", row.id, updateErr);
      continue;
    }
    cancelled += 1;

    const { error: blockErr, count } = await supabase
      .from("availability_blocks")
      .delete({ count: "exact" })
      .eq("property_id", row.property_id)
      .eq("source", "direct")
      .eq("start_date", row.check_in)
      .eq("end_date", row.check_out);
    if (blockErr) {
      console.warn(
        "[cleanup-pending] failed to remove availability block",
        row.id,
        blockErr,
      );
    } else if (count) {
      blocksRemoved += count;
    }
  }

  return NextResponse.json({
    ok: true,
    scanned: stale?.length ?? 0,
    cancelled,
    blocks_removed: blocksRemoved,
    ttl_minutes: PENDING_TTL_MINUTES,
  });
}

export async function POST() {
  return GET();
}

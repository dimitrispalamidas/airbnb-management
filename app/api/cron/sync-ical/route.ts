import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env";
import { syncAllICalFeeds } from "@/lib/ical-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function isAuthorized(): Promise<boolean> {
  const secret = serverEnv.CRON_SECRET;
  if (!secret) return false;
  const h = await headers();
  const auth = h.get("authorization") ?? "";
  if (auth === `Bearer ${secret}`) return true;
  const headerSecret = h.get("x-cron-secret");
  return headerSecret === secret;
}

export async function GET() {
  if (!(await isAuthorized())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  try {
    const results = await syncAllICalFeeds();
    const okCount = results.filter((r) => r.ok).length;
    const failures = results.filter((r) => !r.ok).length;
    return NextResponse.json({
      ok: true,
      processed: results.length,
      succeeded: okCount,
      failed: failures,
      results,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}

import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { fetchAndParseICal, toDateOnly } from "@/lib/ical";
import type { AvailabilitySource, ICalSource } from "@/lib/supabase/types";

export type FeedSyncResult = {
  feed_id: string;
  property_id: string;
  source: ICalSource;
  ok: boolean;
  upserted: number;
  removed: number;
  error?: string;
};

const ICAL_TO_AVAILABILITY: Record<ICalSource, AvailabilitySource> = {
  airbnb: "airbnb",
  booking: "booking",
  other: "manual",
};

export async function syncAllICalFeeds(): Promise<FeedSyncResult[]> {
  const admin = createSupabaseAdminClient();
  const { data: feeds } = await admin
    .from("ical_feeds")
    .select("id, property_id, source, feed_url, active")
    .eq("active", true);
  if (!feeds || feeds.length === 0) return [];

  const results: FeedSyncResult[] = [];
  for (const feed of feeds) {
    const result = await syncFeed({
      feed_id: feed.id as string,
      property_id: feed.property_id as string,
      source: feed.source as ICalSource,
      feed_url: feed.feed_url as string,
    });
    results.push(result);
  }
  return results;
}

export async function syncFeed(feed: {
  feed_id: string;
  property_id: string;
  source: ICalSource;
  feed_url: string;
}): Promise<FeedSyncResult> {
  const admin = createSupabaseAdminClient();
  const parsed = await fetchAndParseICal(feed.feed_url);
  const targetSource = ICAL_TO_AVAILABILITY[feed.source];

  if (!parsed.ok) {
    await admin
      .from("ical_feeds")
      .update({
        last_synced_at: new Date().toISOString(),
        last_status: `error: ${parsed.error}`.slice(0, 200),
      })
      .eq("id", feed.feed_id);
    return {
      feed_id: feed.feed_id,
      property_id: feed.property_id,
      source: feed.source,
      ok: false,
      upserted: 0,
      removed: 0,
      error: parsed.error,
    };
  }

  const validUids = new Set<string>();
  let upserted = 0;

  for (const event of parsed.events) {
    if (!event.uid) continue;
    const start = toDateOnly(event.start);
    const end = toDateOnly(event.end);
    if (start >= end) continue;
    validUids.add(event.uid);
    const { error } = await admin.from("availability_blocks").upsert(
      {
        property_id: feed.property_id,
        source: targetSource,
        start_date: start,
        end_date: end,
        external_uid: event.uid,
        summary: event.summary?.slice(0, 200) ?? null,
      },
      { onConflict: "property_id,source,external_uid" },
    );
    if (!error) upserted += 1;
  }

  let removed = 0;
  const { data: existing } = await admin
    .from("availability_blocks")
    .select("id, external_uid")
    .eq("property_id", feed.property_id)
    .eq("source", targetSource)
    .not("external_uid", "is", null);

  const toDelete = (existing ?? [])
    .filter((row) => !validUids.has(row.external_uid as string))
    .map((row) => row.id as string);

  if (toDelete.length > 0) {
    const { error } = await admin
      .from("availability_blocks")
      .delete()
      .in("id", toDelete);
    if (!error) removed = toDelete.length;
  }

  await admin
    .from("ical_feeds")
    .update({
      last_synced_at: new Date().toISOString(),
      last_status: `ok: ${parsed.events.length} events`,
    })
    .eq("id", feed.feed_id);

  return {
    feed_id: feed.feed_id,
    property_id: feed.property_id,
    source: feed.source,
    ok: true,
    upserted,
    removed,
  };
}

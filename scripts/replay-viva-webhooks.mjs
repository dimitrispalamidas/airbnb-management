/**
 * Replay every captured Viva webhook payload back to the production
 * endpoint. Useful after fixing the handler so that bookings that were
 * paid in Viva but stuck in pending get reconciled without forcing the
 * customer to retry.
 */

import { createClient } from "@supabase/supabase-js";

const targetUrl =
  process.argv[2] ??
  "https://airbnb-management-azure.vercel.app/api/webhooks/viva";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const { data: rows, error } = await supabase
  .from("viva_webhook_log")
  .select("id, received_at, raw_body, event_type_id, transaction_id, outcome")
  .eq("event_type_id", 1796)
  .order("received_at", { ascending: true });

if (error) {
  console.error("query failed:", error);
  process.exit(1);
}

console.log(`Found ${rows.length} stored 1796 events. Replaying to ${targetUrl}\n`);

for (const row of rows) {
  if (!row.raw_body) {
    console.log(`#${row.id}: skipped (no raw_body)`);
    continue;
  }
  // Skip the synthetic test payload we sent earlier with the fake transaction.
  if (row.transaction_id?.startsWith("fake-tx-")) {
    console.log(`#${row.id}: skipped (fake test row)`);
    continue;
  }
  const res = await fetch(targetUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: row.raw_body,
  });
  const txt = (await res.text()).slice(0, 200);
  console.log(
    `#${row.id} tx=${row.transaction_id} originalOutcome=${row.outcome} -> status=${res.status} body=${txt}`,
  );
}

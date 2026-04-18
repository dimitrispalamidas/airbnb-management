"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Copy, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, adminInputClass } from "@/components/admin/admin-form";
import {
  deleteICalFeed,
  upsertICalFeed,
  type ActionState,
} from "@/app/actions/properties";
import { syncFeedNow } from "@/app/actions/ical";
import type { ICalFeed } from "@/lib/supabase/types";
import { publicEnv } from "@/lib/env";

const INITIAL: ActionState = { ok: false };

export function ICalFeedsEditor({
  propertyId,
  feeds,
}: {
  propertyId: string;
  feeds: ICalFeed[];
}) {
  const [state, formAction, pending] = useActionState(upsertICalFeed, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success("Feed saved.");
      formRef.current?.reset();
    } else if (state.message === "validation_error") {
      toast.error("Check the URL.");
    } else if (state.message) {
      toast.error("Could not save feed.");
    }
  }, [state]);

  const exportUrl = `${publicEnv.NEXT_PUBLIC_SITE_URL}/api/ical/${propertyId}`;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)]/40 p-4">
        <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
          Export URL (paste into Airbnb / Booking)
        </p>
        <div className="mt-2 flex items-center gap-2">
          <code className="flex-1 truncate rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-bg)] px-2 py-1 text-xs">
            {exportUrl}
          </code>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(exportUrl);
                toast.success("Copied.");
              } catch {
                toast.error("Could not copy.");
              }
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]"
            aria-label="Copy URL"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>
      </div>

      <form ref={formRef} action={formAction} className="grid gap-3 sm:grid-cols-5">
        <input type="hidden" name="property_id" value={propertyId} />
        <Field label="Source" htmlFor="source">
          <select
            id="source"
            name="source"
            defaultValue="airbnb"
            className={adminInputClass}
          >
            <option value="airbnb">Airbnb</option>
            <option value="booking">Booking.com</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="iCal feed URL" htmlFor="feed_url" className="sm:col-span-3">
          <input
            id="feed_url"
            name="feed_url"
            type="url"
            required
            placeholder="https://www.airbnb.com/calendar/ical/…"
            className={adminInputClass}
          />
        </Field>
        <div className="flex items-end gap-3">
          <label className="flex items-center gap-2 text-xs text-[var(--color-admin-muted-foreground)]">
            <input
              type="checkbox"
              name="active"
              defaultChecked
              className="h-4 w-4 rounded border-[var(--color-admin-border)] bg-[var(--color-admin-muted)]"
            />
            Active
          </label>
          <Button type="submit" size="md" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>

      {feeds.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[var(--color-admin-border)] px-4 py-6 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          No iCal feeds connected yet.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--color-admin-border)] rounded-lg border border-[var(--color-admin-border)]">
          {feeds.map((feed) => (
            <li
              key={feed.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="text-[var(--color-admin-foreground)]">
                  <span className="rounded-full bg-[var(--color-admin-accent)]/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--color-admin-accent)]">
                    {feed.source}
                  </span>{" "}
                  <span
                    className={
                      feed.active
                        ? "text-[var(--color-admin-foreground)]"
                        : "text-[var(--color-admin-muted-foreground)] line-through"
                    }
                  >
                    {feed.active ? "active" : "paused"}
                  </span>
                </p>
                <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
                  {feed.feed_url}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
                  Last sync:{" "}
                  {feed.last_synced_at
                    ? format(new Date(feed.last_synced_at), "d MMM yyyy HH:mm")
                    : "never"}
                  {feed.last_status ? ` · ${feed.last_status}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <SyncFeedButton feedId={feed.id} />
                <form action={deleteICalFeed}>
                  <input type="hidden" name="id" value={feed.id} />
                  <input
                    type="hidden"
                    name="property_id"
                    value={propertyId}
                  />
                  <button
                    type="submit"
                    aria-label="Delete feed"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SyncFeedButton({ feedId }: { feedId: string }) {
  const [pending, startTransition] = React.useTransition();
  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          const result = await syncFeedNow(
            { ok: false },
            fd,
          );
          if (result.ok) {
            toast.success(
              `Synced — ${result.upserted ?? 0} added/updated, ${result.removed ?? 0} removed.`,
            );
          } else {
            toast.error(`Sync failed: ${result.message ?? "unknown"}`);
          }
        });
      }}
    >
      <input type="hidden" name="feed_id" value={feedId} />
      <button
        type="submit"
        disabled={pending}
        aria-label="Sync now"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-admin-foreground)] disabled:opacity-50"
      >
        <RefreshCw
          className={`h-4 w-4 ${pending ? "animate-spin" : ""}`}
        />
      </button>
    </form>
  );
}

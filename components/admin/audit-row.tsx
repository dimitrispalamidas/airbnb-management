"use client";

import * as React from "react";
import { format } from "date-fns";
import { ChevronDown } from "lucide-react";
import type { AuditEntry } from "@/lib/queries/admin-audit";

const ACTION_TONE: Record<string, string> = {
  INSERT: "text-[var(--color-success)]",
  UPDATE: "text-[var(--color-warning)]",
  DELETE: "text-[var(--color-danger)]",
};

export function AuditRow({ entry }: { entry: AuditEntry }) {
  const [open, setOpen] = React.useState(false);
  const tone = ACTION_TONE[entry.action] ?? "text-[var(--color-admin-foreground)]";
  const actor =
    entry.actor_name ||
    entry.actor_email ||
    (entry.actor_id ? entry.actor_id.slice(0, 8) : "system");

  return (
    <li className="bg-[var(--color-admin-surface)]">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm"
      >
        <span className="w-32 shrink-0 text-xs text-[var(--color-admin-muted-foreground)]">
          {format(new Date(entry.created_at), "d MMM HH:mm:ss")}
        </span>
        <span className={`w-20 shrink-0 font-mono text-xs uppercase ${tone}`}>
          {entry.action}
        </span>
        <span className="w-40 shrink-0 truncate font-mono text-xs">
          {entry.entity}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-[var(--color-admin-muted-foreground)]">
          by {actor}
          {entry.entity_id ? ` · ${entry.entity_id.slice(0, 8)}…` : ""}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--color-admin-muted-foreground)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div className="border-t border-[var(--color-admin-border)] px-5 py-3 text-xs">
          <dl className="grid grid-cols-[120px_1fr] gap-y-1 text-[var(--color-admin-muted-foreground)]">
            {entry.actor_email ? (
              <>
                <dt>actor</dt>
                <dd className="text-[var(--color-admin-foreground)]">
                  {entry.actor_name ? `${entry.actor_name} · ` : ""}
                  {entry.actor_email}
                </dd>
              </>
            ) : null}
            {entry.entity_id ? (
              <>
                <dt>entity_id</dt>
                <dd className="font-mono text-[var(--color-admin-foreground)]">
                  {entry.entity_id}
                </dd>
              </>
            ) : null}
            {entry.ip ? (
              <>
                <dt>ip</dt>
                <dd className="text-[var(--color-admin-foreground)]">
                  {entry.ip}
                </dd>
              </>
            ) : null}
            {entry.ua ? (
              <>
                <dt>user agent</dt>
                <dd className="truncate text-[var(--color-admin-foreground)]">
                  {entry.ua}
                </dd>
              </>
            ) : null}
          </dl>

          {entry.diff && Object.keys(entry.diff).length > 0 ? (
            <pre className="mt-3 overflow-x-auto rounded-md bg-[var(--color-admin-bg)] p-3 text-[11px] text-[var(--color-admin-foreground)]">
              {JSON.stringify(entry.diff, null, 2)}
            </pre>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { requireAdmin } from "@/lib/auth";
import {
  listAuditEntities,
  listAuditLog,
} from "@/lib/queries/admin-audit";
import { PageHeader } from "@/components/admin/page-header";
import { AuditRow } from "@/components/admin/audit-row";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit log" };
export const dynamic = "force-dynamic";

const ACTIONS = ["", "INSERT", "UPDATE", "DELETE"] as const;

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string; action?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const entity = params.entity || undefined;
  const action = params.action || undefined;

  const [entries, entities] = await Promise.all([
    listAuditLog({ entity, action, limit: 300 }),
    listAuditEntities(),
  ]);

  return (
    <div>
      <PageHeader
        kicker="Compliance"
        title="Audit log"
        description="Recent changes across the platform. Admin-only."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
        <span className="text-[var(--color-admin-muted-foreground)]">
          Entity:
        </span>
        <Link
          href="/admin/audit"
          className={cn(
            "rounded-full border px-3 py-1",
            !entity
              ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
              : "border-[var(--color-admin-border)] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]",
          )}
        >
          all
        </Link>
        {entities.map((e) => {
          const params = new URLSearchParams();
          params.set("entity", e);
          if (action) params.set("action", action);
          return (
            <Link
              key={e}
              href={`/admin/audit?${params.toString()}`}
              className={cn(
                "rounded-full border px-3 py-1 font-mono",
                entity === e
                  ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
                  : "border-[var(--color-admin-border)] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]",
              )}
            >
              {e}
            </Link>
          );
        })}

        <span className="ml-3 text-[var(--color-admin-muted-foreground)]">
          Action:
        </span>
        {ACTIONS.map((a) => {
          const params = new URLSearchParams();
          if (entity) params.set("entity", entity);
          if (a) params.set("action", a);
          const active = (a || undefined) === action;
          return (
            <Link
              key={a || "all"}
              href={`/admin/audit${params.toString() ? `?${params.toString()}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1 font-mono uppercase",
                active
                  ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
                  : "border-[var(--color-admin-border)] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]",
              )}
            >
              {a || "all"}
            </Link>
          );
        })}
      </div>

      <ul className="divide-y divide-[var(--color-admin-border)] overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
        {entries.length === 0 ? (
          <li className="px-5 py-12 text-center text-sm text-[var(--color-admin-muted-foreground)]">
            No audit entries match the current filter.
          </li>
        ) : (
          entries.map((e) => <AuditRow key={e.id} entry={e} />)
        )}
      </ul>
    </div>
  );
}

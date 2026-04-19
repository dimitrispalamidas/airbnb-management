import type { Metadata } from "next";
import Link from "next/link";

import { requireRole } from "@/lib/auth";
import {
  getInquiryCounts,
  listInquiries,
} from "@/lib/queries/admin-inquiries";
import { PageHeader } from "@/components/admin/page-header";
import { InquiryRow } from "@/components/admin/inquiry-row";
import { cn } from "@/lib/utils";
import { AD, adminInquiryFilterLabel } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.inquiries };
export const dynamic = "force-dynamic";

const STATUSES = ["all", "new", "in_progress", "handled", "spam"] as const;
type Status = (typeof STATUSES)[number];

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireRole("staff");
  const params = await searchParams;
  const filter = (STATUSES as readonly string[]).includes(params.status ?? "")
    ? (params.status as Status)
    : "all";

  const [inquiries, counts] = await Promise.all([
    listInquiries(filter === "all" ? undefined : filter),
    getInquiryCounts(),
  ]);

  return (
    <div>
      <PageHeader
        kicker={AD.kickers.inbox}
        title={AD.inquiries.title}
        description={AD.inquiries.description}
      />

      <div className="mb-4 flex flex-wrap gap-1">
        {STATUSES.map((s) => {
          const count =
            s === "all"
              ? counts.new + counts.in_progress + counts.handled + counts.spam
              : counts[s];
          const active = filter === s;
          return (
            <Link
              key={s}
              href={s === "all" ? "/admin/inquiries" : `/admin/inquiries?status=${s}`}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs",
                active
                  ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
                  : "border-[var(--color-admin-border)] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]",
              )}
            >
              <span>{adminInquiryFilterLabel(s)}</span>
              <span className="rounded-full bg-[var(--color-admin-muted)] px-1.5 text-[10px] text-[var(--color-admin-muted-foreground)]">
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      <ul className="divide-y divide-[var(--color-admin-border)] overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
        {inquiries.length === 0 ? (
          <li className="px-5 py-12 text-center text-sm text-[var(--color-admin-muted-foreground)]">
            {filter === "all"
              ? AD.inquiries.empty
              : AD.inquiries.emptyFiltered}
          </li>
        ) : (
          inquiries.map((inq) => (
            <InquiryRow
              key={inq.id}
              inquiry={inq}
              canDelete={user.profile.role === "admin"}
            />
          ))
        )}
      </ul>
    </div>
  );
}

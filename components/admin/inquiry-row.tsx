"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { ChevronDown, Mail, Phone, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  deleteInquiry,
  updateInquiryStatus,
} from "@/app/actions/inquiry-admin";
import type { InquiryWithProperty } from "@/lib/queries/admin-inquiries";
import { AD, adminInquiryFilterLabel } from "@/lib/admin/strings";

const STATUSES = ["new", "in_progress", "handled", "spam"] as const;

export function InquiryRow({
  inquiry,
  canDelete,
}: {
  inquiry: InquiryWithProperty;
  canDelete: boolean;
}) {
  const [open, setOpen] = React.useState(inquiry.status === "new");

  return (
    <li className="bg-[var(--color-admin-surface)]">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <StatusBadge status={inquiry.status} />
          <div className="min-w-0">
            <p className="truncate text-sm text-[var(--color-admin-foreground)]">
              {inquiry.name}{" "}
              <span className="text-[var(--color-admin-muted-foreground)]">
                · {inquiry.email}
              </span>
            </p>
            <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
              {inquiry.property
                ? inquiry.property.name?.en ?? inquiry.property.name?.el
                : AD.inquiryRow.noProperty}{" "}
              ·{" "}
              {format(new Date(inquiry.created_at), "d MMM HH:mm", {
                locale: el,
              })}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div className="space-y-4 border-t border-[var(--color-admin-border)] px-5 pb-5 pt-4">
          <p className="whitespace-pre-wrap text-sm text-[var(--color-admin-foreground)]">
            {inquiry.message}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href={`mailto:${inquiry.email}`}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-admin-border)] px-3 py-1 text-[var(--color-admin-foreground)] hover:bg-[var(--color-admin-muted)]"
            >
              <Mail className="h-3 w-3" /> {AD.inquiryRow.reply}
            </a>
            {inquiry.phone ? (
              <a
                href={`tel:${inquiry.phone}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--color-admin-border)] px-3 py-1 text-[var(--color-admin-foreground)] hover:bg-[var(--color-admin-muted)]"
              >
                <Phone className="h-3 w-3" /> {inquiry.phone}
              </a>
            ) : null}
            {inquiry.property ? (
              <Link
                href={`/admin/properties/${inquiry.property.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--color-admin-border)] px-3 py-1 text-[var(--color-admin-foreground)] hover:bg-[var(--color-admin-muted)]"
              >
                {AD.inquiryRow.openProperty}
              </Link>
            ) : null}

            <span className="ml-auto inline-flex items-center gap-2">
              <form action={updateInquiryStatus}>
                <input type="hidden" name="id" value={inquiry.id} />
                <select
                  name="status"
                  defaultValue={inquiry.status}
                  onChange={(e) => {
                    e.currentTarget.form?.requestSubmit();
                  }}
                  className="h-8 rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {adminInquiryFilterLabel(s)}
                    </option>
                  ))}
                </select>
              </form>
              {canDelete ? (
                <form
                  action={deleteInquiry}
                  onSubmit={(e) => {
                    if (!confirm(AD.inquiryRow.deleteConfirm))
                      e.preventDefault();
                  }}
                >
                  <input type="hidden" name="id" value={inquiry.id} />
                  <button
                    type="submit"
                    aria-label={AD.inquiryRow.deleteInquiry}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              ) : null}
            </span>
          </div>
        </div>
      ) : null}
    </li>
  );
}

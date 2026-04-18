import type { Metadata } from "next";
import Link from "next/link";
import { format } from "date-fns";
import { Plus } from "lucide-react";

import { requireRole } from "@/lib/auth";
import {
  listBookings,
  type BookingFilter,
} from "@/lib/queries/admin-bookings";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatCurrencyEUR, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bookings" };
export const dynamic = "force-dynamic";

const FILTERS: { id: BookingFilter; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "pending", label: "Pending" },
  { id: "past", label: "Past" },
  { id: "all", label: "All" },
];

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  await requireRole("staff");
  const params = await searchParams;
  const filter: BookingFilter =
    (FILTERS.map((f) => f.id) as string[]).includes(params.filter ?? "")
      ? (params.filter as BookingFilter)
      : "upcoming";
  const bookings = await listBookings(filter);

  return (
    <div>
      <PageHeader
        kicker="Reservations"
        title="Bookings"
        description="All confirmed and pending stays across your portfolio."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/bookings/new">
              <Plus className="h-4 w-4" />
              New booking
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-1">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <Link
              key={f.id}
              href={`/admin/bookings?filter=${f.id}`}
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1.5 text-xs",
                active
                  ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
                  : "border-[var(--color-admin-border)] text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-16 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          No bookings in this view yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--color-admin-muted)]/50 text-[10px] uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
              <tr>
                <th className="px-4 py-3 text-left">Guest</th>
                <th className="px-4 py-3 text-left">Property</th>
                <th className="px-4 py-3 text-left">Dates</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-admin-border)]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-[var(--color-admin-muted)]/30">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="font-medium text-[var(--color-admin-foreground)] hover:text-[var(--color-admin-accent)]"
                    >
                      {b.guest_name}
                    </Link>
                    <p className="text-xs text-[var(--color-admin-muted-foreground)]">
                      {b.guest_email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-admin-muted-foreground)]">
                    {b.property
                      ? b.property.name?.en ?? b.property.name?.el
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-admin-muted-foreground)]">
                    {format(new Date(b.check_in), "d MMM")} –{" "}
                    {format(new Date(b.check_out), "d MMM yyyy")}
                    <span className="ml-2 text-xs">· {b.nights}n</span>
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--color-admin-foreground)]">
                    {formatCurrencyEUR(Number(b.total_eur), "en-GB")}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

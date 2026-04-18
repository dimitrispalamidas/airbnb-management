import type { Metadata } from "next";
import Link from "next/link";

import { requireRole } from "@/lib/auth";
import { listBookingProperties } from "@/lib/queries/admin-bookings";
import { PageHeader } from "@/components/admin/page-header";
import { BookingForm } from "@/components/admin/booking-form";

export const metadata: Metadata = { title: "New booking" };
export const dynamic = "force-dynamic";

export default async function NewBookingPage() {
  await requireRole("staff");
  const properties = await listBookingProperties();

  if (properties.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          crumbs={[
            { label: "Bookings", href: "/admin/bookings" },
            { label: "New" },
          ]}
          title="New booking"
        />
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-12 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          Activate at least one property before creating a booking.{" "}
          <Link
            href="/admin/properties"
            className="text-[var(--color-admin-accent)] hover:underline"
          >
            Go to properties →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: "Bookings", href: "/admin/bookings" },
          { label: "New" },
        ]}
        title="New booking"
        description="Manual booking entry for direct, returning or external guests."
      />
      <BookingForm mode="create" properties={properties} />
    </div>
  );
}

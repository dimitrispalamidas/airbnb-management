import type { Metadata } from "next";
import Link from "next/link";

import { requireRole } from "@/lib/auth";
import { listBookingProperties } from "@/lib/queries/admin-bookings";
import { PageHeader } from "@/components/admin/page-header";
import { BookingForm } from "@/components/admin/booking-form";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.bookingNew };
export const dynamic = "force-dynamic";

export default async function NewBookingPage() {
  await requireRole("staff");
  const properties = await listBookingProperties();

  if (properties.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          crumbs={[
            { label: AD.crumbs.bookings, href: "/admin/bookings" },
            { label: AD.crumbs.new },
          ]}
          title={AD.bookings.new}
        />
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-12 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          {AD.bookings.needActiveProperty}{" "}
          <Link
            href="/admin/properties"
            className="text-[var(--color-admin-accent)] hover:underline"
          >
            {AD.bookings.goToProperties}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: AD.crumbs.bookings, href: "/admin/bookings" },
          { label: AD.crumbs.new },
        ]}
        title={AD.bookings.new}
        description={AD.bookings.newDescription}
      />
      <BookingForm mode="create" properties={properties} />
    </div>
  );
}

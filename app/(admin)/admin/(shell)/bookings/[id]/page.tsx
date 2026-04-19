import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth";
import {
  getBookingById,
  listBookingProperties,
} from "@/lib/queries/admin-bookings";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { BookingForm } from "@/components/admin/booking-form";
import { DeleteBookingButton } from "@/components/admin/delete-booking-button";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.bookingDetail };
export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("staff");
  const { id } = await params;
  const [booking, properties] = await Promise.all([
    getBookingById(id),
    listBookingProperties(),
  ]);
  if (!booking) notFound();

  const canDelete = user.profile.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: AD.crumbs.bookings, href: "/admin/bookings" },
          { label: booking.guest_name },
        ]}
        title={booking.guest_name}
        description={`${booking.property?.name?.en ?? booking.property?.name?.el ?? AD.common.dash} · ${booking.nights} ${AD.bookings.nightsWord}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.status} />
            {canDelete ? (
              <DeleteBookingButton
                bookingId={booking.id}
                guestName={booking.guest_name}
              />
            ) : null}
          </div>
        }
      />
      <BookingForm mode="edit" properties={properties} booking={booking} />
    </div>
  );
}

"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteBooking } from "@/app/actions/bookings";

export function DeleteBookingButton({
  bookingId,
  guestName,
}: {
  bookingId: string;
  guestName: string;
}) {
  return (
    <form
      action={deleteBooking}
      onSubmit={(e) => {
        if (
          !confirm(
            `Permanently delete booking for "${guestName}"? Use Cancel status instead unless this is a test record.`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={bookingId} />
      <Button type="submit" variant="outline" size="sm">
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </form>
  );
}

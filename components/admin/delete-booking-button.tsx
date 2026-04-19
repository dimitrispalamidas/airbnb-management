"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteBooking } from "@/app/actions/bookings";
import { AD } from "@/lib/admin/strings";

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
            AD.deleteBooking.confirm.replace("{name}", guestName),
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={bookingId} />
      <Button type="submit" variant="outline" size="sm">
        <Trash2 className="h-4 w-4" />
        {AD.deleteBooking.button}
      </Button>
    </form>
  );
}

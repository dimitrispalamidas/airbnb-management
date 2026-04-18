"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProperty } from "@/app/actions/properties";

export function DeletePropertyButton({
  propertyId,
  name,
}: {
  propertyId: string;
  name: string;
}) {
  return (
    <form
      action={deleteProperty}
      onSubmit={(e) => {
        if (
          !confirm(
            `Delete "${name}"? This permanently removes images, amenities, pricing rules, feeds and bookings.`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={propertyId} />
      <Button type="submit" variant="outline" size="sm">
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>
    </form>
  );
}

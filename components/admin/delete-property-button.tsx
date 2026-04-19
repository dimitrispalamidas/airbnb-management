"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProperty } from "@/app/actions/properties";
import { AD } from "@/lib/admin/strings";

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
          !confirm(AD.deleteProperty.confirm.replace("{name}", name))
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={propertyId} />
      <Button type="submit" variant="outline" size="sm">
        <Trash2 className="h-4 w-4" />
        {AD.deleteProperty.button}
      </Button>
    </form>
  );
}

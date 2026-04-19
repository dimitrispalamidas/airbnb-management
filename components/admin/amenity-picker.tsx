"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AMENITY_KEYS,
  AMENITY_LABELS_EL,
  type AmenityKey,
} from "@/lib/amenities";
import { updateAmenities } from "@/app/actions/properties";
import { AD } from "@/lib/admin/strings";

export function AmenityPicker({
  propertyId,
  selected,
}: {
  propertyId: string;
  selected: AmenityKey[];
}) {
  const [picked, setPicked] = React.useState<Set<AmenityKey>>(
    new Set(selected),
  );
  const [pending, startTransition] = React.useTransition();
  const initialRef = React.useRef(new Set(selected).size);

  function toggle(key: AmenityKey) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function save() {
    startTransition(async () => {
      const result = await updateAmenities(propertyId, Array.from(picked));
      if (result.ok) {
        initialRef.current = picked.size;
        toast.success(AD.amenityPicker.saved);
      } else {
        toast.error(AD.amenityPicker.saveFailed);
      }
    });
  }

  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {AMENITY_KEYS.map((key) => {
          const active = picked.has(key);
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => toggle(key)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                  active
                    ? "border-[var(--color-admin-accent)]/60 bg-[var(--color-admin-accent)]/10 text-[var(--color-admin-foreground)]"
                    : "border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-muted-foreground)] hover:text-[var(--color-admin-foreground)]",
                )}
              >
                {AMENITY_LABELS_EL[key]}
                {active ? (
                  <Check className="h-4 w-4 text-[var(--color-admin-accent)]" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={save} disabled={pending}>
          {pending ? AD.common.saving : AD.amenityPicker.save}
        </Button>
      </div>
    </div>
  );
}

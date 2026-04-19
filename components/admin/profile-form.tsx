"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOwnProfile, type ActionState } from "@/app/actions/users";
import { AD } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

export function ProfileForm({
  email,
  fullName,
  phone,
}: {
  email: string;
  fullName: string | null;
  phone: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    updateOwnProfile,
    INITIAL,
  );

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.profileForm.saved);
    } else if (state.message) {
      toast.error(AD.profileForm.saveFailed);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">{AD.profileForm.email}</Label>
        <Input
          id="email"
          value={email}
          disabled
          readOnly
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-muted-foreground)]"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="full_name">{AD.profileForm.fullName}</Label>
        <Input
          id="full_name"
          name="full_name"
          defaultValue={fullName ?? ""}
          required
          minLength={2}
          maxLength={120}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">{AD.profileForm.phoneOptional}</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={phone ?? ""}
          maxLength={40}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? AD.common.saving : AD.profileForm.saveChanges}
        </Button>
      </div>
    </form>
  );
}

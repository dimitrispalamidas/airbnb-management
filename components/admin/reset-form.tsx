"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setNewPassword, type AuthState } from "@/app/actions/auth";
import { AD } from "@/lib/admin/strings";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: AD.resetForm.errors.validation_error,
  no_session: AD.resetForm.errors.no_session,
  server_error: AD.resetForm.errors.server_error,
};

export function ResetForm() {
  const [state, formAction, pending] = useActionState(setNewPassword, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.resetForm.genericError);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label
          htmlFor="password"
          className="text-[var(--color-admin-foreground)]"
        >
          {AD.resetForm.newPassword}
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>
      <div className="space-y-2">
        <Label
          htmlFor="confirm"
          className="text-[var(--color-admin-foreground)]"
        >
          {AD.resetForm.confirmPassword}
        </Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? AD.resetForm.saving : AD.resetForm.submit}
      </Button>
    </form>
  );
}

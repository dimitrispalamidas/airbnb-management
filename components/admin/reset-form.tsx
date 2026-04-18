"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setNewPassword, type AuthState } from "@/app/actions/auth";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: "Passwords don't match or are too short.",
  no_session: "Your reset link has expired. Request a new one.",
  server_error: "Could not update password. Try again.",
};

export function ResetForm() {
  const [state, formAction, pending] = useActionState(setNewPassword, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label
          htmlFor="password"
          className="text-[var(--color-admin-foreground)]"
        >
          New password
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
          Confirm password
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
        {pending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}

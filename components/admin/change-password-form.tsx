"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword, type AuthState } from "@/app/actions/auth";
import { AD } from "@/lib/admin/strings";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  invalid_current: AD.changePasswordForm.errors.invalid_current,
  validation_error: AD.changePasswordForm.errors.validation_error,
  no_session: AD.changePasswordForm.errors.no_session,
  server_error: AD.changePasswordForm.errors.server_error,
};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.changePasswordForm.success);
      formRef.current?.reset();
    } else if (state.message) {
      toast.error(
        ERROR_MAP[state.message] ?? AD.changePasswordForm.genericError,
      );
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current">{AD.changePasswordForm.current}</Label>
        <Input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
          minLength={1}
          maxLength={72}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="next">{AD.changePasswordForm.next}</Label>
        <Input
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm">{AD.changePasswordForm.confirm}</Label>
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

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? AD.changePasswordForm.updating : AD.changePasswordForm.submit}
        </Button>
      </div>
    </form>
  );
}

"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset, type AuthState } from "@/app/actions/auth";
import { AD } from "@/lib/admin/strings";

const INITIAL: AuthState = { ok: false };

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    INITIAL,
  );
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.recoverForm.success);
      formRef.current?.reset();
    } else if (state.message === "rate_limited") {
      toast.error(AD.recoverForm.rateLimited);
    } else if (state.message) {
      toast.error(AD.recoverForm.genericError);
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-[var(--color-admin-foreground)]">
          {AD.auth.email}
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? AD.recoverForm.sending : AD.recoverForm.submit}
      </Button>
    </form>
  );
}

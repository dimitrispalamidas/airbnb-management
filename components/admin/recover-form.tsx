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

  const fieldClass =
    "h-11 rounded-lg border-border/80 bg-white text-foreground shadow-sm focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20";

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-xs font-semibold text-foreground">
          {AD.auth.email}
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full rounded-full text-base font-semibold"
        disabled={pending}
      >
        {pending ? AD.recoverForm.sending : AD.recoverForm.submit}
      </Button>
    </form>
  );
}

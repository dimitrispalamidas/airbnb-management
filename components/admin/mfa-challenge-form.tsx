"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { challengeMfa, type AuthState } from "@/app/actions/auth";
import { AD } from "@/lib/admin/strings";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  invalid_code: AD.mfaChallenge.errors.invalid_code,
  no_factor: AD.mfaChallenge.errors.no_factor,
  challenge_failed: AD.mfaChallenge.errors.challenge_failed,
  rate_limited: AD.mfaChallenge.errors.rate_limited,
};

export function MfaChallengeForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(challengeMfa, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.mfaChallenge.genericError);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="space-y-2">
        <Label htmlFor="code" className="text-[var(--color-admin-foreground)]">
          {AD.mfaChallenge.codeLabel}
        </Label>
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          minLength={6}
          required
          pattern="\d{6}"
          autoFocus
          className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-center font-mono text-lg tracking-[0.4em] text-[var(--color-admin-foreground)]"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? AD.mfaChallenge.verifying : AD.mfaChallenge.verify}
      </Button>
    </form>
  );
}

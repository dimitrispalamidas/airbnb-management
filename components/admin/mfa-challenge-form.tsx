"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { challengeMfa, type AuthState } from "@/app/actions/auth";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  invalid_code: "Invalid code. Try again.",
  no_factor: "No authenticator enrolled.",
  challenge_failed: "Could not start the challenge.",
  rate_limited: "Too many attempts. Try again shortly.",
};

export function MfaChallengeForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(challengeMfa, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="space-y-2">
        <Label htmlFor="code" className="text-[var(--color-admin-foreground)]">
          6-digit code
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
        {pending ? "Verifying…" : "Verify"}
      </Button>
    </form>
  );
}

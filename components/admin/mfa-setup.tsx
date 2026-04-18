"use client";

import * as React from "react";
import { useActionState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  startMfaEnrollment,
  verifyMfaEnrollment,
  type AuthState,
} from "@/app/actions/auth";

type EnrollData = {
  factorId: string;
  qr: string;
  secret: string;
};

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  invalid_code: "Invalid code. Try again.",
  challenge_failed: "Could not verify code. Try again.",
};

export function MfaSetup() {
  const [enroll, setEnroll] = React.useState<EnrollData | null>(null);
  const [starting, setStarting] = React.useState(false);
  const [state, formAction, pending] = useActionState(
    verifyMfaEnrollment,
    INITIAL,
  );

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  async function handleStart() {
    setStarting(true);
    const result = await startMfaEnrollment();
    setStarting(false);
    if (!result.ok || !result.factorId || !result.qr || !result.secret) {
      toast.error(result.message ?? "Could not start enrollment.");
      return;
    }
    setEnroll({
      factorId: result.factorId,
      qr: result.qr,
      secret: result.secret,
    });
  }

  if (!enroll) {
    return (
      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={handleStart}
        disabled={starting}
      >
        {starting ? "Generating…" : "Generate QR code"}
      </Button>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--color-admin-border)] bg-white p-3">
        <Image
          src={enroll.qr}
          alt="Two-factor QR code"
          width={220}
          height={220}
          unoptimized
          className="mx-auto"
        />
      </div>

      <div>
        <Label className="text-[var(--color-admin-muted-foreground)]">
          Manual setup key
        </Label>
        <code className="mt-1 block break-all rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] p-2 text-xs">
          {enroll.secret}
        </code>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="factorId" value={enroll.factorId} />
        <div className="space-y-2">
          <Label
            htmlFor="code"
            className="text-[var(--color-admin-foreground)]"
          >
            Enter the 6-digit code from your app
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
            className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-center font-mono text-lg tracking-[0.4em] text-[var(--color-admin-foreground)]"
          />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Verifying…" : "Verify and enable"}
        </Button>
      </form>
    </div>
  );
}

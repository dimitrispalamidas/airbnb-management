"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithPassword, type AuthState } from "@/app/actions/auth";
import { AD } from "@/lib/admin/strings";

const INITIAL: AuthState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  invalid_credentials: AD.auth.errors.invalid_credentials,
  validation_error: AD.auth.errors.validation_error,
  rate_limited: AD.auth.errors.rate_limited,
};

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(
    signInWithPassword,
    INITIAL,
  );

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (!state.ok && state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.auth.errors.generic);
    }
  }, [state]);

  const fieldClass =
    "h-11 rounded-lg border-border/80 bg-white text-foreground shadow-sm focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20";

  return (
    <form action={formAction} className="space-y-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <div className="space-y-2">
        <Label
          htmlFor="email"
          className="text-xs font-semibold text-foreground"
        >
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

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="password"
            className="text-xs font-semibold text-foreground"
          >
            {AD.auth.password}
          </Label>
          <Link
            href="/admin/recover"
            className="shrink-0 text-xs font-medium text-primary transition-colors hover:underline"
          >
            {AD.auth.forgot}
          </Link>
        </div>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className={fieldClass}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-1 h-12 w-full rounded-full text-base font-semibold"
        disabled={pending}
      >
        {pending ? AD.auth.signingIn : AD.auth.signIn}
      </Button>
    </form>
  );
}

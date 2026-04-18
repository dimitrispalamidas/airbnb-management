"use client";

import * as React from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterForm({
  placeholder,
  submitLabel,
  consent,
}: {
  placeholder: string;
  submitLabel: string;
  consent: string;
}) {
  const [submitted, setSubmitted] = React.useState(false);

  return (
    <form
      className="flex flex-col gap-3 md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <div className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          disabled={submitted}
          placeholder={placeholder}
          className="ring-focus flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-5 py-3 text-sm placeholder:text-[var(--color-muted-foreground)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={submitted}
          className="ring-focus inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-foreground)] px-5 py-3 text-sm font-medium text-[var(--color-background)] hover:opacity-90 disabled:opacity-60"
        >
          {submitted ? (
            <>
              <Check className="h-4 w-4" />
              ✓
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
      <p className="max-w-md text-xs text-[var(--color-muted-foreground)]">
        {consent}
      </p>
    </form>
  );
}

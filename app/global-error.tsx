"use client";

import * as React from "react";
import "@/app/globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[global-error]", error);
  }, [error]);

  return (
    <html lang="el" suppressHydrationWarning>
      <body
        className="flex min-h-screen items-center justify-center bg-[var(--color-background)] p-6 text-[var(--color-foreground)]"
        suppressHydrationWarning
      >
        <div className="max-w-md text-center">
          <p className="kicker justify-center">500</p>
          <h1 className="mt-4 font-serif text-4xl tracking-tight">
            Something went wrong
          </h1>
          {error.digest ? (
            <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
              ref: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => reset()}
            className="mt-8 inline-flex items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}

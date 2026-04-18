"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  React.useEffect(() => {
    console.error("[error.tsx]", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6 py-24">
      <div className="max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted-foreground)]">
          500
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">
          {t("generic")}
        </h1>
        {error.digest ? (
          <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
            ref: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex justify-center">
          <Button onClick={() => reset()}>Try again</Button>
        </div>
      </div>
    </main>
  );
}

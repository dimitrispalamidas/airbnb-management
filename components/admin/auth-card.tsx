import Link from "next/link";
import { publicEnv } from "@/lib/env";
import { AD } from "@/lib/admin/strings";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="font-serif text-2xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
          >
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <p className="mt-2 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {AD.auth.consoleSubtitle}
          </p>
        </div>

        <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-[var(--shadow-card)]">
          <h1 className="text-left font-serif text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-left text-sm leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-8">{children}</div>
        </div>

        {footer ? (
          <div className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  );
}

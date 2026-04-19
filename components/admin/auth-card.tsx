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
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="font-serif text-2xl tracking-tight text-[var(--color-admin-foreground)]"
          >
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-admin-muted-foreground)]">
            {AD.auth.consoleSubtitle}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-7 shadow-[var(--shadow-card)]">
          <h1 className="font-serif text-2xl tracking-tight">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-6">{children}</div>
        </div>

        {footer ? (
          <div className="mt-6 text-center text-xs text-[var(--color-admin-muted-foreground)]">
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  );
}

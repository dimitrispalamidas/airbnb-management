import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { label: string; href?: string };

export function PageHeader({
  kicker,
  title,
  description,
  crumbs,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 pb-6">
      <div className="min-w-0">
        {crumbs && crumbs.length > 0 ? (
          <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-[var(--color-admin-muted-foreground)]">
            {crumbs.map((c, idx) => (
              <span key={`${c.label}-${idx}`} className="flex items-center gap-1">
                {c.href ? (
                  <Link href={c.href} className="hover:text-[var(--color-admin-foreground)]">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
                {idx < crumbs.length - 1 ? (
                  <ChevronRight className="h-3 w-3" />
                ) : null}
              </span>
            ))}
          </nav>
        ) : kicker ? (
          <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            {kicker}
          </p>
        ) : null}
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-[var(--color-admin-muted-foreground)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </header>
  );
}

import { cn } from "@/lib/utils";

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-6",
        className,
      )}
    >
      <header className="mb-5">
        <h2 className="font-serif text-lg tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
            {description}
          </p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-[var(--color-admin-foreground)]"
      >
        {label}
      </label>
      {children}
      {hint ? (
        <p className="text-[11px] text-[var(--color-admin-muted-foreground)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const adminInputClass =
  "flex h-10 w-full rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 text-sm text-[var(--color-admin-foreground)] outline-none ring-focus placeholder:text-[var(--color-admin-muted-foreground)] focus-visible:border-[var(--color-admin-accent)]";

export const adminTextareaClass =
  "flex min-h-24 w-full rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 py-2 text-sm text-[var(--color-admin-foreground)] outline-none ring-focus placeholder:text-[var(--color-admin-muted-foreground)] focus-visible:border-[var(--color-admin-accent)]";

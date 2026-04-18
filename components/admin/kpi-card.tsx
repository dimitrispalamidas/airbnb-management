import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const toneClass = {
    default: "text-[var(--color-admin-foreground)]",
    success: "text-[var(--color-success)]",
    warning: "text-[var(--color-warning)]",
    danger: "text-[var(--color-danger)]",
  }[tone];

  return (
    <div className="rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
          {label}
        </p>
        {Icon ? (
          <Icon className="h-4 w-4 text-[var(--color-admin-muted-foreground)]" />
        ) : null}
      </div>
      <p className={cn("mt-3 font-serif text-3xl tracking-tight", toneClass)}>
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-admin-muted-foreground)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

import { cn } from "@/lib/utils";
import { adminStatusLabel } from "@/lib/admin/strings";

const TONE: Record<string, string> = {
  active: "bg-[var(--color-success)]/15 text-[var(--color-success)]",
  draft: "bg-[var(--color-admin-muted)] text-[var(--color-admin-muted-foreground)]",
  paused: "bg-[var(--color-warning)]/15 text-[var(--color-warning)]",
  pending: "bg-[var(--color-warning)]/15 text-[var(--color-warning)]",
  confirmed: "bg-[var(--color-success)]/15 text-[var(--color-success)]",
  cancelled: "bg-[var(--color-danger)]/15 text-[var(--color-danger)]",
  completed: "bg-[var(--color-admin-accent)]/15 text-[var(--color-admin-accent)]",
  new: "bg-[var(--color-admin-accent)]/15 text-[var(--color-admin-accent)]",
  in_progress: "bg-[var(--color-warning)]/15 text-[var(--color-warning)]",
  handled: "bg-[var(--color-success)]/15 text-[var(--color-success)]",
  spam: "bg-[var(--color-danger)]/15 text-[var(--color-danger)]",
  scheduled: "bg-[var(--color-admin-accent)]/15 text-[var(--color-admin-accent)]",
  done: "bg-[var(--color-success)]/15 text-[var(--color-success)]",
  skipped: "bg-[var(--color-admin-muted)] text-[var(--color-admin-muted-foreground)]",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        TONE[status] ?? "bg-[var(--color-admin-muted)] text-[var(--color-admin-muted-foreground)]",
        className,
      )}
    >
      {adminStatusLabel(status)}
    </span>
  );
}

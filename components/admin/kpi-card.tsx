import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    default: "text-foreground tabular-nums",
    success: "text-[var(--color-success)] tabular-nums",
    warning: "text-[var(--color-warning)] tabular-nums",
    danger: "text-[var(--color-danger)] tabular-nums",
  }[tone];

  return (
    <Card className="border-border/60 shadow-sm ring-1 ring-foreground/5">
      <CardHeader className="grid-cols-[1fr_auto] gap-2">
        <CardDescription className="text-xs uppercase tracking-wider">
          {label}
        </CardDescription>
        {Icon ? (
          <Icon className="h-4 w-4 text-muted-foreground" />
        ) : null}
        <CardTitle
          className={cn(
            "col-span-2 mt-2 font-serif text-3xl tracking-tight",
            toneClass,
          )}
        >
          {value}
        </CardTitle>
        {hint ? (
          <CardDescription className="col-span-2">{hint}</CardDescription>
        ) : null}
      </CardHeader>
    </Card>
  );
}

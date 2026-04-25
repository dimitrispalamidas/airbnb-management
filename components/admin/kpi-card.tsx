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
    default: "text-foreground",
    success: "text-[var(--color-success)]",
    warning: "text-[var(--color-warning)]",
    danger: "text-[var(--color-danger)]",
  }[tone];

  return (
    <Card className="ring-foreground/10">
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

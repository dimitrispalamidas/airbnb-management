import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--color-muted)] text-[var(--color-foreground)]",
        primary:
          "border-transparent bg-[var(--color-primary)] text-[var(--color-primary-foreground)]",
        outline: "border-[var(--color-border)] text-[var(--color-foreground)]",
        success:
          "border-transparent bg-[color-mix(in_oklab,var(--color-success)_15%,white)] text-[var(--color-success)]",
        warning:
          "border-transparent bg-[color-mix(in_oklab,var(--color-warning)_15%,white)] text-[var(--color-warning)]",
        danger:
          "border-transparent bg-[color-mix(in_oklab,var(--color-danger)_15%,white)] text-[var(--color-danger)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}

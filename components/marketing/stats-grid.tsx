"use client";

import { AnimatedCounter } from "./animated-counter";

type Stat = {
  prefix: string;
  value: number;
  suffix: string;
  decimals: number;
  label: string;
};

export function StatsGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-[var(--color-foreground)] p-6 md:p-8"
        >
          <p className="text-5xl font-semibold tracking-tight text-[var(--color-accent)] md:text-6xl">
            <AnimatedCounter
              target={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              decimals={stat.decimals}
            />
          </p>
          <p className="mt-3 text-sm text-white/70">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}

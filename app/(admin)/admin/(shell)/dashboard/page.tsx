import type { Metadata } from "next";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bath,
  CalendarRange,
  Mail,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { getDashboardKpis } from "@/lib/queries/admin-stats";
import { formatCurrencyEUR } from "@/lib/utils";
import { KpiCard } from "@/components/admin/kpi-card";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const kpis = await getDashboardKpis();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            {format(new Date(), "EEEE · d MMM yyyy")}
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight md:text-4xl">
            Welcome back, {user.profile.full_name?.split(" ")[0] || "there"}.
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/properties/new"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 py-2 text-sm hover:bg-[var(--color-admin-border)]"
          >
            <Sparkles className="h-4 w-4" />
            New property
          </Link>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active properties"
          value={String(kpis.activeProperties)}
          icon={Sparkles}
        />
        <KpiCard
          label="Occupancy MTD"
          value={`${kpis.occupancyPct}%`}
          hint="confirmed bookings · this month"
          icon={TrendingUp}
          tone={kpis.occupancyPct >= 60 ? "success" : "default"}
        />
        <KpiCard
          label="Revenue MTD"
          value={formatCurrencyEUR(kpis.revenueMtdEur, "en-GB")}
          hint="check-ins this month"
          icon={Wallet}
          tone="success"
        />
        <KpiCard
          label="Pending tasks"
          value={String(kpis.pendingTasks)}
          hint="cleanings to schedule / complete"
          icon={Bath}
          tone={kpis.pendingTasks > 0 ? "warning" : "default"}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <KpiCard
          label="New inquiries"
          value={String(kpis.newInquiries)}
          icon={Mail}
          tone={kpis.newInquiries > 0 ? "warning" : "default"}
        />
        <KpiCard
          label="Upcoming check-ins"
          value={String(kpis.upcomingCheckIns.length)}
          hint="next 14 days"
          icon={ArrowDownToLine}
        />
        <KpiCard
          label="Upcoming check-outs"
          value={String(kpis.upcomingCheckOuts.length)}
          hint="next 14 days"
          icon={ArrowUpFromLine}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Upcoming check-ins"
          icon={ArrowDownToLine}
          empty="No check-ins in the next 14 days."
          items={kpis.upcomingCheckIns.map((b) => ({
            id: b.id,
            primary: b.guest_name,
            secondary:
              b.property?.name?.en ?? b.property?.name?.el ?? "—",
            meta: format(new Date(b.check_in), "EEE d MMM"),
            extra: `${b.nights}n · ${formatCurrencyEUR(Number(b.total_eur), "en-GB")}`,
            href: `/admin/bookings/${b.id}`,
          }))}
        />
        <Panel
          title="Upcoming check-outs"
          icon={ArrowUpFromLine}
          empty="No check-outs in the next 14 days."
          items={kpis.upcomingCheckOuts.map((b) => ({
            id: b.id,
            primary: b.guest_name,
            secondary:
              b.property?.name?.en ?? b.property?.name?.el ?? "—",
            meta: format(new Date(b.check_out), "EEE d MMM"),
            href: `/admin/bookings/${b.id}`,
          }))}
        />
      </section>

      <section className="rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-5">
        <div className="flex items-center gap-2">
          <CalendarRange className="h-4 w-4 text-[var(--color-admin-muted-foreground)]" />
          <h2 className="text-sm uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            Quick actions
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            href="/admin/calendar"
            title="Open calendar"
            description="Multi-property availability."
          />
          <QuickAction
            href="/admin/bookings"
            title="View bookings"
            description="All direct & OTA bookings."
          />
          <QuickAction
            href="/admin/inquiries"
            title="Triage inquiries"
            description="Reply within 24h."
          />
          <QuickAction
            href="/admin/tasks"
            title="Cleaning board"
            description="Schedule & assign."
          />
        </div>
      </section>
    </div>
  );
}

function Panel({
  title,
  icon: Icon,
  items,
  empty,
}: {
  title: string;
  icon: typeof CalendarRange;
  empty: string;
  items: Array<{
    id: string;
    primary: string;
    secondary: string;
    meta: string;
    extra?: string;
    href: string;
  }>;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
      <header className="flex items-center justify-between border-b border-[var(--color-admin-border)] px-5 py-3">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[var(--color-admin-muted-foreground)]" />
          <h3 className="text-sm font-medium">{title}</h3>
        </div>
      </header>
      {items.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          {empty}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-admin-border)]">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-admin-muted)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-[var(--color-admin-foreground)]">
                    {item.primary}
                  </p>
                  <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
                    {item.secondary}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
                    {item.meta}
                  </p>
                  {item.extra ? (
                    <p className="text-xs text-[var(--color-admin-foreground)]">
                      {item.extra}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function QuickAction({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-lg border border-[var(--color-admin-border)] p-4 transition-colors hover:border-[var(--color-admin-accent)]/40 hover:bg-[var(--color-admin-muted)]"
    >
      <p className="text-sm font-medium text-[var(--color-admin-foreground)]">
        {title}
      </p>
      <p className="mt-1 text-xs text-[var(--color-admin-muted-foreground)]">
        {description}
      </p>
    </Link>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { format } from "date-fns";
import { el } from "date-fns/locale";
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
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.dashboard };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const kpis = await getDashboardKpis();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            {format(new Date(), "EEEE · d MMM yyyy", { locale: el })}
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight md:text-4xl">
            {AD.dashboard.welcome},{" "}
            {user.profile.full_name?.split(" ")[0] || AD.dashboard.welcomeThere}.
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/properties/new"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 py-2 text-sm hover:bg-[var(--color-admin-border)]"
          >
            <Sparkles className="h-4 w-4" />
            {AD.dashboard.newProperty}
          </Link>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={AD.dashboard.kpiActiveProperties}
          value={String(kpis.activeProperties)}
          icon={Sparkles}
        />
        <KpiCard
          label={AD.dashboard.kpiOccupancy}
          value={`${kpis.occupancyPct}%`}
          hint={AD.dashboard.kpiOccupancyHint}
          icon={TrendingUp}
          tone={kpis.occupancyPct >= 60 ? "success" : "default"}
        />
        <KpiCard
          label={AD.dashboard.kpiRevenue}
          value={formatCurrencyEUR(kpis.revenueMtdEur, "el-GR")}
          hint={AD.dashboard.kpiRevenueHint}
          icon={Wallet}
          tone="success"
        />
        <KpiCard
          label={AD.dashboard.kpiPendingTasks}
          value={String(kpis.pendingTasks)}
          hint={AD.dashboard.kpiPendingTasksHint}
          icon={Bath}
          tone={kpis.pendingTasks > 0 ? "warning" : "default"}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <KpiCard
          label={AD.dashboard.kpiNewInquiries}
          value={String(kpis.newInquiries)}
          icon={Mail}
          tone={kpis.newInquiries > 0 ? "warning" : "default"}
        />
        <KpiCard
          label={AD.dashboard.kpiUpcomingIn}
          value={String(kpis.upcomingCheckIns.length)}
          hint={AD.dashboard.hint14days}
          icon={ArrowDownToLine}
        />
        <KpiCard
          label={AD.dashboard.kpiUpcomingOut}
          value={String(kpis.upcomingCheckOuts.length)}
          hint={AD.dashboard.hint14days}
          icon={ArrowUpFromLine}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={AD.dashboard.panelIn}
          icon={ArrowDownToLine}
          empty={AD.dashboard.emptyIn}
          items={kpis.upcomingCheckIns.map((b) => ({
            id: b.id,
            primary: b.guest_name,
            secondary:
              b.property?.name?.en ?? b.property?.name?.el ?? AD.common.dash,
            meta: format(new Date(b.check_in), "EEE d MMM", { locale: el }),
            extra: `${b.nights}${AD.dashboard.nightsShort} · ${formatCurrencyEUR(Number(b.total_eur), "el-GR")}`,
            href: `/admin/bookings/${b.id}`,
          }))}
        />
        <Panel
          title={AD.dashboard.panelOut}
          icon={ArrowUpFromLine}
          empty={AD.dashboard.emptyOut}
          items={kpis.upcomingCheckOuts.map((b) => ({
            id: b.id,
            primary: b.guest_name,
            secondary:
              b.property?.name?.en ?? b.property?.name?.el ?? AD.common.dash,
            meta: format(new Date(b.check_out), "EEE d MMM", { locale: el }),
            href: `/admin/bookings/${b.id}`,
          }))}
        />
      </section>

      <section className="rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-5">
        <div className="flex items-center gap-2">
          <CalendarRange className="h-4 w-4 text-[var(--color-admin-muted-foreground)]" />
          <h2 className="text-sm uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            {AD.dashboard.quickActions}
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            href="/admin/calendar"
            title={AD.dashboard.qaCalendar}
            description={AD.dashboard.qaCalendarDesc}
          />
          <QuickAction
            href="/admin/bookings"
            title={AD.dashboard.qaBookings}
            description={AD.dashboard.qaBookingsDesc}
          />
          <QuickAction
            href="/admin/inquiries"
            title={AD.dashboard.qaInquiries}
            description={AD.dashboard.qaInquiriesDesc}
          />
          <QuickAction
            href="/admin/tasks"
            title={AD.dashboard.qaTasks}
            description={AD.dashboard.qaTasksDesc}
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

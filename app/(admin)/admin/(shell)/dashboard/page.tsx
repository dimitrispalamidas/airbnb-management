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
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";

export const metadata: Metadata = { title: AD.meta.dashboard };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const kpis = await getDashboardKpis();

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {format(new Date(), "EEEE · d MMM yyyy", { locale: el })}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {AD.dashboard.welcome},{" "}
            {user.profile.full_name?.split(" ")[0] || AD.dashboard.welcomeThere}.
          </h1>
        </div>
        <Button asChild variant="cta" size="default">
          <Link href="/admin/properties/new">
            <Sparkles data-icon="inline-start" />
            {AD.dashboard.newProperty}
          </Link>
        </Button>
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">
              {AD.dashboard.quickActions}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        </CardContent>
      </Card>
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
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-0">
        {items.length === 0 ? (
          <Empty className="py-6">
            <EmptyHeader>
              <EmptyDescription>{empty}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">
                      {item.primary}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.secondary}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {item.meta}
                    </p>
                    {item.extra ? (
                      <p className="text-xs text-foreground">{item.extra}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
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
      className="group rounded-lg border border-border p-4 transition-colors hover:border-accent/40 hover:bg-muted"
    >
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </Link>
  );
}

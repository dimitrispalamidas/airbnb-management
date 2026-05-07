import { getTranslations } from "next-intl/server";
import {
  BarChart3,
  BedDouble,
  CalendarCheck,
  Camera,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  HeadphonesIcon,
  LineChart,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Waves,
  Wallet,
  Wifi,
  Wrench,
} from "lucide-react";
import Image from "next/image";

import { OTA_LOGOS } from "@/components/marketing/ota-logos";

const VILLA_HERO =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80";
const PHOTO_THUMBS = [
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
];

const CHANNEL_IDS = ["airbnb", "booking", "vrbo", "expedia"] as const;

export default async function FeaturesSection() {
  const t = await getTranslations("marketing.services");
  const m = await getTranslations("marketing.servicesMock");

  return (
    <section id="services" className="section">
      <div className="mx-auto w-full max-w-[90rem] px-5 md:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="text-balance text-[46px] font-semibold leading-tight tracking-tight">
            {t("title")}{" "}
            <span className="text-primary">{t("titleAccent")}</span>
          </h2>
          <p className="lead mt-5">{t("subtitle")}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-12 md:gap-5">
          {/* BIG — Photography (Resideful's "Listing Optimization" equivalent) */}
          <BentoCard
            className="md:col-span-7 md:row-span-2"
            icon={Camera}
            label={m("photography.label")}
            labelIcon={Star}
            title={t("items.photography.title")}
            desc={t("items.photography.desc")}
          >
            <ListingMock
              title={m("photography.listingTitle")}
              subtitle={m("photography.listingSubtitle")}
              rating={m("photography.rating")}
              amenities={[
                { icon: Wifi, label: m("photography.wifi") },
                { icon: Car, label: m("photography.parking") },
                { icon: Waves, label: m("photography.pool") },
                { icon: BedDouble, label: m("photography.kitchen") },
              ]}
              price={m("photography.price")}
              perNight={m("photography.perNight")}
              badge={m("photography.badge")}
              host={m("photography.host")}
            />
          </BentoCard>

          {/* Dynamic pricing */}
          <BentoCard
            className="md:col-span-5"
            icon={LineChart}
            label={m("pricing.label")}
            labelIcon={TrendingUp}
            title={t("items.pricing.title")}
            desc={t("items.pricing.desc")}
          >
            <PricingMock
              tonight={m("pricing.tonight")}
              price={m("pricing.price")}
              occupancy={m("pricing.occupancyLabel")}
            />
          </BentoCard>

          {/* Guests / 24-7 */}
          <BentoCard
            className="md:col-span-5"
            icon={HeadphonesIcon}
            label={m("guests.label")}
            labelIcon={TrendingUp}
            title={t("items.guests.title")}
            desc={t("items.guests.desc")}
          >
            <ChatMock
              newMessage={m("guests.newMessage")}
              guestMeta={m("guests.guestMeta")}
              replied={m("guests.replied")}
              guestText={m("guests.guestText")}
              agentText={m("guests.agentText")}
            />
          </BentoCard>

          {/* Reporting / Owner dashboard */}
          <BentoCard
            className="md:col-span-12"
            icon={BarChart3}
            label={m("reporting.label")}
            labelIcon={TrendingUp}
            title={t("items.reporting.title")}
            desc={t("items.reporting.desc")}
          >
            <DashboardMock
              browserUrl={m("reporting.browserUrl")}
              revenueLabel={m("reporting.revenueLabel")}
              revenueValue={m("reporting.revenueValue")}
              delta={m("reporting.delta")}
              bookingsLabel={m("reporting.bookingsLabel")}
              bookingsValue={m("reporting.bookingsValue")}
              expensesLabel={m("reporting.expensesLabel")}
              expensesValue={m("reporting.expensesValue")}
              occupancyLabel={m("reporting.occupancyLabel")}
              occupancyValue={m("reporting.occupancyValue")}
              adrLabel={m("reporting.adrLabel")}
              adrValue={m("reporting.adrValue")}
              reviewsLabel={m("reporting.reviewsLabel")}
              reviewsValue={m("reporting.reviewsValue")}
            />
          </BentoCard>

          {/* Channel management */}
          <BentoCard
            className="md:col-span-5"
            icon={Globe2}
            label={m("channel.label")}
            title={t("items.channel.title")}
            desc={t("items.channel.desc")}
          >
            <ChannelMock
              syncedStatus={m("channel.syncedStatus")}
              noOverbookings={m("channel.noOverbookings")}
            />
          </BentoCard>

          {/* Cleaning — compact list */}
          <BentoCard
            className="md:col-span-4"
            icon={Sparkles}
            label={m("cleaning.label")}
            title={t("items.cleaning.title")}
            desc={t("items.cleaning.desc")}
          >
            <CleaningMock
              tasks={[
                {
                  icon: Sparkles,
                  label: m("cleaning.task1"),
                  status: m("cleaning.task1Status"),
                },
                {
                  icon: BedDouble,
                  label: m("cleaning.task2"),
                  status: m("cleaning.task2Status"),
                },
                {
                  icon: ClipboardCheck,
                  label: m("cleaning.task3"),
                  status: m("cleaning.task3Status"),
                },
              ]}
            />
          </BentoCard>

          {/* Maintenance */}
          <BentoCard
            className="md:col-span-3"
            icon={Wrench}
            label={m("maintenance.label")}
            title={t("items.maintenance.title")}
            desc={t("items.maintenance.desc")}
          >
            <MaintenanceMock
              ticket={m("maintenance.ticket")}
              status={m("maintenance.status")}
            />
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

/* -----------------------------------------------------------------------------
 * Card shell
 * -------------------------------------------------------------------------- */

type BentoCardProps = {
  className?: string;
  icon: React.ElementType;
  title: string;
  desc: string;
  label?: string;
  labelIcon?: React.ElementType;
  children?: React.ReactNode;
};

function BentoCard({
  className,
  icon: Icon,
  title,
  desc,
  label,
  labelIcon: LabelIcon,
  children,
}: BentoCardProps) {
  return (
    <article
      className={`group relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-border/60 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-border hover:shadow-md md:p-8 ${
        className ?? ""
      }`}
    >
      <header className="flex items-start justify-between gap-4">
        <span className="icon-chip">
          <Icon className="size-5" />
        </span>
        {label && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-primary">
            {LabelIcon && <LabelIcon className="size-3.5" />}
            {label}
          </span>
        )}
      </header>

      <div>
        <h3 className="text-xl font-semibold tracking-tight md:text-[1.375rem]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {desc}
        </p>
      </div>

      {children && <div className="mt-auto">{children}</div>}
    </article>
  );
}

/* -----------------------------------------------------------------------------
 * Visual mockups (decorative)
 * -------------------------------------------------------------------------- */

type Amenity = { icon: React.ElementType; label: string };

function ListingMock({
  title,
  subtitle,
  rating,
  amenities,
  price,
  perNight,
  badge,
  host,
}: {
  title: string;
  subtitle: string;
  rating: string;
  amenities: Amenity[];
  price: string;
  perNight: string;
  badge: string;
  host: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--color-tint-warm)]/60 p-3 md:p-4">
      {/* Resideful-style: 1 hero photo (50%) + 2×2 thumb grid (50%) */}
      <div className="grid grid-cols-2 gap-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
          <Image
            src={VILLA_HERO}
            alt=""
            fill
            sizes="(min-width: 768px) 30vw, 45vw"
            className="object-cover"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PHOTO_THUMBS.map((src) => (
            <div
              key={src}
              className="relative aspect-[4/3] overflow-hidden rounded-xl"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 768px) 14vw, 22vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium">
          <Star className="size-3.5 fill-primary text-primary" />
          {rating}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted-foreground sm:grid-cols-4">
        {amenities.map(({ icon: I, label }) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <I className="size-3.5" />
            {label}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
        <p className="text-sm">
          <span className="text-base font-semibold text-foreground">
            {price}
          </span>{" "}
          <span className="text-xs text-muted-foreground">{perNight}</span>
        </p>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            <Users className="size-3" /> {host}
          </span>
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
            {badge}
          </span>
        </div>
      </div>
    </div>
  );
}

function PricingMock({
  tonight,
  price,
  occupancy,
}: {
  tonight: string;
  price: string;
  occupancy: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--color-tint-warm)]/60 p-4">
      <div className="flex items-end justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {tonight}
        </span>
        <span className="text-2xl font-semibold tracking-tight text-foreground">
          {price}
        </span>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: "95%" }}
        />
      </div>
      <p className="mt-2 text-xs font-medium text-muted-foreground">
        {occupancy}
      </p>
    </div>
  );
}

function ChatMock({
  newMessage,
  guestMeta,
  replied,
  guestText,
  agentText,
}: {
  newMessage: string;
  guestMeta: string;
  replied: string;
  guestText: string;
  agentText: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--color-tint-warm)]/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold">{newMessage}</p>
          <p className="text-[11px] text-muted-foreground">{guestMeta}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {replied}
        </span>
      </div>
      <div className="space-y-2">
        <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-border/60 bg-background px-3 py-2 text-xs leading-relaxed">
          {guestText}
        </div>
        <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-xs leading-relaxed text-primary-foreground shadow-sm">
          {agentText}
        </div>
      </div>
    </div>
  );
}

function DashboardMock({
  browserUrl,
  revenueLabel,
  revenueValue,
  delta,
  bookingsLabel,
  bookingsValue,
  expensesLabel,
  expensesValue,
  occupancyLabel,
  occupancyValue,
  adrLabel,
  adrValue,
  reviewsLabel,
  reviewsValue,
}: {
  browserUrl: string;
  revenueLabel: string;
  revenueValue: string;
  delta: string;
  bookingsLabel: string;
  bookingsValue: string;
  expensesLabel: string;
  expensesValue: string;
  occupancyLabel: string;
  occupancyValue: string;
  adrLabel: string;
  adrValue: string;
  reviewsLabel: string;
  reviewsValue: string;
}) {
  // Static heights for the mini bar chart — kept stable on the server.
  const bars = [40, 55, 48, 62, 70, 58, 72, 80, 68, 88, 92, 78, 85, 95];

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-background shadow-sm">
      {/* Browser chrome */}
      <div className="flex items-center gap-1.5 border-b border-border/60 bg-[var(--color-tint-warm)] px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {browserUrl}
        </span>
      </div>

      {/* Body */}
      <div className="grid gap-4 p-5 md:grid-cols-5">
        {/* Hero metric + chart */}
        <div className="md:col-span-3">
          <p className="text-xs text-muted-foreground">{revenueLabel}</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-semibold tabular-nums tracking-tight">
              {revenueValue}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <TrendingUp className="size-3" />
              {delta}
            </span>
          </div>
          <div className="mt-4 flex h-20 items-end gap-1 rounded-xl bg-[var(--color-tint-warm)]/60 p-3">
            {bars.map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-t bg-primary/70"
              />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-background/80 px-3 py-2.5 shadow-sm">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarCheck className="size-3.5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {bookingsLabel}
                </p>
                <p className="mt-0.5 text-base font-semibold tabular-nums tracking-tight">
                  {bookingsValue}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-background/80 px-3 py-2.5 shadow-sm">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Wallet className="size-3.5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {expensesLabel}
                </p>
                <p className="mt-0.5 text-base font-semibold tabular-nums tracking-tight">
                  {expensesValue}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar metric tiles */}
        <div className="grid grid-cols-3 gap-2 md:col-span-2 md:grid-cols-1">
          <div className="rounded-xl border border-border/60 bg-background p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {occupancyLabel}
            </p>
            <p className="mt-1 text-base font-semibold tabular-nums">
              {occupancyValue}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {adrLabel}
            </p>
            <p className="mt-1 text-base font-semibold tabular-nums">
              {adrValue}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {reviewsLabel}
            </p>
            <p className="mt-1 text-base font-semibold tabular-nums">
              {reviewsValue}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelMock({
  syncedStatus,
  noOverbookings,
}: {
  syncedStatus: string;
  noOverbookings: string;
}) {
  const channels = OTA_LOGOS.filter((l) =>
    (CHANNEL_IDS as readonly string[]).includes(l.id),
  );

  return (
    <div className="rounded-2xl bg-[var(--color-tint-warm)]/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          {syncedStatus}
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">
          {noOverbookings}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {channels.map(({ id, src, label, w, h }) => (
          <div
            key={id}
            className="flex h-12 items-center justify-center rounded-xl border border-border/60 bg-background px-3"
          >
            <Image
              src={src}
              alt={label}
              width={w}
              height={h}
              className="h-5 w-auto opacity-80"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function MaintenanceMock({
  ticket,
  status,
}: {
  ticket: string;
  status: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--color-tint-warm)]/60 p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-medium">
          <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-4" />
          </span>
          {ticket}
        </span>
      </div>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-wide text-emerald-600">
        {status}
      </p>
    </div>
  );
}

function CleaningMock({
  tasks,
}: {
  tasks: { icon: React.ElementType; label: string; status: string }[];
}) {
  return (
    <div className="space-y-2">
      {tasks.map(({ icon: I, label, status }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-xl border border-border/60 bg-[var(--color-tint-warm)]/60 px-3 py-2.5"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <I className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{label}</p>
            <p className="truncate text-[10px] font-medium text-primary">
              {status}
            </p>
          </div>
          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
        </div>
      ))}
    </div>
  );
}

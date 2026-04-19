"use client";

import * as React from "react";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { ChevronDown, ArrowUpRight, ArrowRight } from "lucide-react";
import {
  Camera,
  Globe2,
  HeadphonesIcon,
  LineChart,
  Sparkles,
  Wrench,
  Receipt,
  LayoutDashboard,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";

// ─── Icon map (stays client-side) ────────────────────────────────────────────

const ICON_MAP: Record<string, React.ElementType> = {
  channel: Globe2,
  pricing: LineChart,
  photography: Camera,
  guests: HeadphonesIcon,
  cleaning: Sparkles,
  maintenance: Wrench,
  compliance: Receipt,
  reporting: LayoutDashboard,
};

// ─── Types (only serializable data crosses the server/client boundary) ────────

export type ServiceItemData = {
  key: string;
  href: string;
};

export type GroupData = {
  label: string;
  items: ServiceItemData[];
};

type NavMenuProps = {
  locale: string;
  propertiesHref: string;
  valuationLabel: string;
  propertiesLabel: string;
  adminLabel: string;
  blogLabel: string;
  aboutLabel: string;
  contactLabel: string;
  servicesLabel: string;
  homeLabel: string;
  serviceGroups: GroupData[];
  serviceItems: Record<string, { title: string; desc: string }>;
};

// ─── Component ───────────────────────────────────────────────────────────────

export function NavMenu({
  locale,
  propertiesHref,
  valuationLabel,
  propertiesLabel,
  adminLabel,
  blogLabel,
  aboutLabel,
  contactLabel,
  servicesLabel,
  homeLabel,
  serviceGroups,
  serviceItems,
}: NavMenuProps) {
  return (
    <NavigationMenu.Root
      className="relative hidden md:flex"
      aria-label={homeLabel}
      delayDuration={100}
    >
      <NavigationMenu.List className="flex items-center gap-1">
        {/* ── Services mega menu ── */}
        <NavigationMenu.Item>
          <NavigationMenu.Trigger className="group flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-[var(--color-foreground)]/80 transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] data-[state=open]:bg-[var(--color-muted)] data-[state=open]:text-[var(--color-foreground)]">
            {servicesLabel}
            <ChevronDown
              className="h-3.5 w-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180"
              aria-hidden
            />
          </NavigationMenu.Trigger>

          <NavigationMenu.Content className="absolute left-0 top-full">
            <div className="mt-2 w-[620px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-5 shadow-[var(--shadow-float)]">
              <div className="grid grid-cols-2 gap-6">
                {serviceGroups.map((group) => (
                  <div key={group.label}>
                    <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
                      {group.label}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map(({ key, href }) => {
                        const item = serviceItems[key];
                        const Icon = ICON_MAP[key];
                        if (!item || !Icon) return null;
                        return (
                          <li key={key}>
                            <NavigationMenu.Link asChild>
                              <Link
                                href={href as "/services"}
                                className="group/item flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[var(--color-muted)]"
                              >
                                <span className="icon-chip mt-0.5 flex-shrink-0 transition-colors group-hover/item:bg-[var(--color-accent-soft)]">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div>
                                  <p className="text-sm font-medium leading-none text-[var(--color-foreground)]">
                                    {item.title}
                                  </p>
                                  <p className="mt-1 text-xs leading-snug text-[var(--color-muted-foreground)]">
                                    {item.desc}
                                  </p>
                                </div>
                              </Link>
                            </NavigationMenu.Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Footer strip */}
              <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--color-muted)] px-4 py-3">
                <p className="text-xs text-[var(--color-muted-foreground)]">
                  {locale === "el"
                    ? "Δωρεάν εκτίμηση εσόδων — απάντηση σε 24ω"
                    : "Free revenue estimate — reply in 24h"}
                </p>
                <NavigationMenu.Link asChild>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent-deep)] hover:underline"
                  >
                    {valuationLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </NavigationMenu.Link>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        {/* ── Simple links ── */}
        {[
          { href: "/about", label: aboutLabel },
          { href: "/blog", label: blogLabel },
          { href: "/contact", label: contactLabel },
        ].map((link) => (
          <NavigationMenu.Item key={link.href}>
            <NavigationMenu.Link asChild>
              <Link
                href={link.href as "/about" | "/blog" | "/contact"}
                className="block rounded-full px-3 py-1.5 text-sm text-[var(--color-foreground)]/80 transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              >
                {link.label}
              </Link>
            </NavigationMenu.Link>
          </NavigationMenu.Item>
        ))}

        {/* ── Cross-surface Properties link ── */}
        <NavigationMenu.Item>
          <NavigationMenu.Link asChild>
            <a
              href={propertiesHref}
              className="ml-1 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-[var(--color-foreground)]/80 transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
            >
              {propertiesLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </NavigationMenu.Link>
        </NavigationMenu.Item>

        <NavigationMenu.Item>
          <NavigationMenu.Link asChild>
            <a
              href="/admin"
              className="ml-0.5 inline-flex items-center rounded-full px-3 py-1.5 text-sm text-[var(--color-foreground)]/80 transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
            >
              {adminLabel}
            </a>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>

      {/* Radix viewport — renders the Content portalled into this div */}
      <div className="absolute left-0 top-full w-full">
        <NavigationMenu.Viewport className="relative origin-top overflow-visible data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 duration-150" />
      </div>
    </NavigationMenu.Root>
  );
}

// ─── Header right slot ────────────────────────────────────────────────────────

export function HeaderRight({ valuationLabel }: { valuationLabel: string }) {
  return (
    <div className="hidden items-center gap-2 md:flex">
      <LocaleSwitcher />
      <Button asChild variant="primary" size="sm" className="ml-1">
        <Link href="/contact">
          {valuationLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bath,
  CalendarDays,
  ClipboardList,
  Home,
  type LucideIcon,
  Mail,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: UserRole[];
};

const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: AD.nav.groupWorkspace,
    items: [
      { href: "/admin/dashboard", label: AD.nav.dashboard, icon: Home },
      { href: "/admin/calendar", label: AD.nav.calendar, icon: CalendarDays },
    ],
  },
  {
    group: AD.nav.groupInventory,
    items: [
      { href: "/admin/properties", label: AD.nav.properties, icon: Sparkles },
      { href: "/admin/bookings", label: AD.nav.bookings, icon: ClipboardList },
      { href: "/admin/inquiries", label: AD.nav.inquiries, icon: Mail },
      { href: "/admin/tasks", label: AD.nav.cleaning, icon: Bath },
    ],
  },
  {
    group: AD.nav.groupAdmin,
    items: [
      {
        href: "/admin/users",
        label: AD.nav.users,
        icon: Users,
        roles: ["admin"],
      },
      { href: "/admin/audit", label: AD.nav.auditLog, icon: ShieldCheck, roles: ["admin"] },
      { href: "/admin/settings", label: AD.nav.settings, icon: Settings },
    ],
  },
];

export function SidebarNav({ role }: { role: UserRole }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-6 p-4">
      {NAV.map((section, idx) => {
        const items = section.items.filter(
          (i) => !i.roles || i.roles.includes(role),
        );
        if (items.length === 0) return null;
        return (
          <div key={`${section.group}-${idx}`}>
            <p className="px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-admin-muted-foreground)]">
              {section.group}
            </p>
            <ul className="mt-2 space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                        active
                          ? "bg-[var(--color-admin-nav-active)] font-medium text-[var(--color-primary)]"
                          : "text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-admin-foreground)]",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

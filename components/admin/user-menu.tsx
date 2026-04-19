"use client";

import * as React from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { LogOut, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { signOut } from "@/app/actions/auth";
import { AD, adminRoleLabel } from "@/lib/admin/strings";

export function UserMenu({
  email,
  fullName,
  role,
  hasMfa,
}: {
  email: string;
  fullName: string | null;
  role: string;
  hasMfa: boolean;
}) {
  const initials = (fullName ?? email)
    .split(/[\s.@_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  const [signingOut, startSignOut] = React.useTransition();

  const handleSignOut = React.useCallback(() => {
    startSignOut(async () => {
      try {
        await signOut();
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("NEXT_REDIRECT")
        ) {
          return;
        }
        toast.error(AD.auth.errors.signOut);
      }
    });
  }, []);

  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-3 rounded-lg p-1.5 pr-3 text-left transition-colors hover:bg-[var(--color-admin-muted)]"
          aria-label={AD.userMenu.aria}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-admin-accent)]/15 text-xs font-medium text-[var(--color-admin-accent)]">
            {initials || "?"}
          </span>
          <span className="hidden flex-col leading-tight md:flex">
            <span className="text-sm text-[var(--color-admin-foreground)]">
              {fullName || email}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
              {adminRoleLabel(role)}
            </span>
          </span>
        </button>
      </Dropdown.Trigger>

      <Dropdown.Portal>
        <Dropdown.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-1.5 text-sm shadow-[var(--shadow-float)]"
        >
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-[var(--color-admin-foreground)]">
              {fullName || AD.common.dash}
            </p>
            <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
              {email}
            </p>
          </div>
          <Dropdown.Separator className="my-1 h-px bg-[var(--color-admin-border)]" />

          <Dropdown.Item asChild>
            <Link
              href="/admin/settings"
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 outline-none transition-colors hover:bg-[var(--color-admin-muted)] focus:bg-[var(--color-admin-muted)]"
            >
              <User className="h-4 w-4" />
              {AD.userMenu.profileSettings}
            </Link>
          </Dropdown.Item>
          <Dropdown.Item asChild>
            <Link
              href="/admin/2fa/setup"
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 outline-none transition-colors hover:bg-[var(--color-admin-muted)] focus:bg-[var(--color-admin-muted)]"
            >
              <ShieldCheck className="h-4 w-4" />
              {hasMfa ? AD.userMenu.manage2fa : AD.userMenu.enable2fa}
            </Link>
          </Dropdown.Item>

          <Dropdown.Separator className="my-1 h-px bg-[var(--color-admin-border)]" />

          <Dropdown.Item
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              handleSignOut();
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-[var(--color-danger)] outline-none transition-colors hover:bg-[var(--color-admin-muted)] focus:bg-[var(--color-admin-muted)] data-[disabled]:cursor-wait data-[disabled]:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {signingOut ? AD.userMenu.signingOut : AD.userMenu.signOut}
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

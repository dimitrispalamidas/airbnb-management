"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";

type NavLink = { href: string; label: string };

export function MobileNav({
  links,
  ownersLabel,
  propertiesLabel,
  propertiesHref,
  adminLabel,
}: {
  links: readonly NavLink[];
  ownersLabel: string;
  propertiesLabel?: string;
  propertiesHref?: string;
  adminLabel?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)]/80 bg-background/70 text-[var(--color-foreground)] shadow-sm transition-colors hover:bg-[var(--color-muted)] md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col bg-[var(--color-background)] p-6 shadow-2xl outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold tracking-tight">
              Menu
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)]"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <nav className="mt-10 flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted)]"
              >
                {link.label}
              </Link>
            ))}
            {propertiesHref && propertiesLabel ? (
              <a
                href={propertiesHref}
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted)]"
              >
                <span className="inline-flex items-center gap-2">
                  {propertiesLabel}
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </a>
            ) : null}
            {adminLabel ? (
              <NextLink
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted)]"
              >
                {adminLabel}
              </NextLink>
            ) : null}
          </nav>

          <div className="mt-auto flex flex-col gap-3 pt-8">
            <LocaleSwitcher />
            <Button
              asChild
              variant="default"
              size="lg"
              className="rounded-full px-7"
              onClick={() => setOpen(false)}
            >
              <Link href="/contact">
                {ownersLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

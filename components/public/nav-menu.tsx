"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

type NavMenuProps = {
  locale: string;
  propertiesHref: string;
  propertiesLabel: string;
  adminLabel: string;
  blogLabel: string;
  aboutLabel: string;
  contactLabel: string;
  servicesLabel: string;
  homeLabel: string;
};

export function NavMenu({
  locale,
  propertiesHref,
  propertiesLabel,
  adminLabel,
  blogLabel,
  aboutLabel,
  contactLabel,
  servicesLabel,
  homeLabel,
}: NavMenuProps) {
  const moreLabel = locale === "el" ? "Περισσότερα" : "More";

  return (
    <NavigationMenu
      className="relative hidden md:flex"
      aria-label={homeLabel}
      delayDuration={100}
      viewport={false}
    >
      <NavigationMenuList className="flex items-center gap-1.5">
        {/* ── Simple links ── */}
        {[
          { href: "/#services", label: servicesLabel },
          { href: "/#about",    label: aboutLabel },
          { href: "/blog",      label: blogLabel },
          { href: "/contact",   label: contactLabel },
        ].map((link) => (
          <NavigationMenuItem key={link.href}>
            <NavigationMenuLink
              asChild
              className={`${navigationMenuTriggerStyle()} rounded-full border border-transparent bg-transparent px-4 font-medium transition-colors hover:border-border/60 hover:bg-muted/70`}
            >
              <Link href={link.href}>
                {link.label}
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}

        {/* ── Secondary links in compact dropdown ── */}
        <NavigationMenuItem>
          <NavigationMenuTrigger className="rounded-full border border-transparent bg-transparent px-4 font-medium text-[var(--color-foreground)] transition-colors hover:border-border/60 hover:bg-muted/70">
            {moreLabel}
          </NavigationMenuTrigger>
          <NavigationMenuContent className="bg-background">
            <div className="w-[220px] p-2">
              <ul className="flex flex-col gap-1">
                <li>
                  <NavigationMenuLink asChild>
                    <Link
                      href={propertiesHref}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/80"
                    >
                      {propertiesLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <NextLink
                      href="/admin"
                      className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/80"
                    >
                      {adminLabel}
                    </NextLink>
                  </NavigationMenuLink>
                </li>
              </ul>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

// ─── Header right slot ────────────────────────────────────────────────────────

export function HeaderRight({ valuationLabel }: { valuationLabel: string }) {
  return (
    <>
      <LocaleSwitcher />
      <Button asChild variant="default" size="sm" className="ml-1 rounded-full shadow-sm">
        <Link href="/contact">
          {valuationLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </>
  );
}

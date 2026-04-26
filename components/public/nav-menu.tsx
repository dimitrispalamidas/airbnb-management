"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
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
  const pathname = usePathname();

  const linkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#") || href.startsWith("#")) return false;
    return pathname === href || (href.length > 1 && pathname.startsWith(href + "/"));
  };

  const navLinkClass = (href: string) =>
    cn(
      "inline-flex h-9 items-center border-0 bg-transparent px-2.5 text-sm font-medium text-foreground/80 transition-colors outline-none ring-0 hover:bg-transparent hover:text-primary focus:bg-transparent focus-visible:ring-0 data-active:bg-transparent data-active:shadow-none",
      linkActive(href) && "text-primary hover:text-primary"
    );

  return (
    <NavigationMenu
      className="relative max-w-full"
      aria-label={homeLabel}
      delayDuration={100}
      viewport={false}
    >
      <NavigationMenuList className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 sm:gap-x-2 lg:gap-6">
        <NavigationMenuItem>
          <NavigationMenuLink asChild className={navLinkClass("/")}>
            <Link href="/">{homeLabel}</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        {[
          { href: "/#services", label: servicesLabel },
          { href: "/#about", label: aboutLabel },
          { href: "/blog", label: blogLabel },
          { href: "/contact", label: contactLabel },
        ].map((link) => (
          <NavigationMenuItem key={link.href}>
            <NavigationMenuLink asChild className={navLinkClass(link.href)}>
              <Link href={link.href}>{link.label}</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}

        <NavigationMenuItem>
          <NavigationMenuTrigger
            className={cn(
              "h-9 bg-transparent px-2.5 text-sm font-medium text-foreground/80 shadow-none transition-colors hover:bg-transparent hover:text-primary focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-primary"
            )}
          >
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
      <Button
        asChild
        variant="default"
        className="h-10 rounded-full px-5 text-sm font-semibold shadow-sm"
      >
        <Link href="/contact">
          {valuationLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </>
  );
}

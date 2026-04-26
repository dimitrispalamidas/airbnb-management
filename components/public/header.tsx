import { getLocale, getTranslations } from "next-intl/server";
import { Home } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { bookingUrl } from "@/lib/urls";
import { NavMenu, HeaderRight } from "./nav-menu";
import { MobileNav } from "./mobile-nav";

export async function Header() {
  const t = await getTranslations();
  const locale = await getLocale();
  const propertiesHref = bookingUrl(locale, "/properties");

  const mobileLinks = [
    { href: "/" as const, label: t("nav.home") },
    { href: "/#services", label: t("nav.services") },
    { href: "/#about", label: t("nav.about") },
    { href: "/blog" as const, label: t("nav.blog") },
    { href: "/contact" as const, label: t("nav.contact") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background shadow-[0_1px_0_0_rgba(15,23,42,0.06)]">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[90rem] items-center justify-between gap-3 px-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-foreground transition-opacity hover:opacity-85"
        >
          <Home className="size-7 text-primary" aria-hidden strokeWidth={2.25} />
          <span>{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <NavMenu
            locale={locale}
            propertiesHref={propertiesHref}
            propertiesLabel={t("nav.properties")}
            adminLabel={t("nav.admin")}
            servicesLabel={t("nav.services")}
            aboutLabel={t("nav.about")}
            blogLabel={t("nav.blog")}
            contactLabel={t("nav.contact")}
            homeLabel={t("nav.home")}
          />
        </div>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <HeaderRight valuationLabel={t("marketing.header.valuation")} />
        </div>

        <div className="shrink-0 md:hidden">
          <MobileNav
            links={mobileLinks}
            ownersLabel={t("marketing.header.valuation")}
            propertiesLabel={t("nav.properties")}
            propertiesHref={propertiesHref}
            adminLabel={t("nav.admin")}
          />
        </div>
      </div>
    </header>
  );
}

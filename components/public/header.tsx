import { getLocale, getTranslations } from "next-intl/server";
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
    { href: "/#services", label: t("nav.services") },
    { href: "/#about",    label: t("nav.about") },
    { href: "/blog"      as const, label: t("nav.blog") },
    { href: "/contact"   as const, label: t("nav.contact") },
  ];

  return (
    <header className="sticky top-4 z-50">
      <div className="container-prose">
        <div className="flex h-16 w-full items-center justify-between gap-6 rounded-full border border-border/50 bg-background/90 px-4 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.45)] backdrop-blur-lg md:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex flex-shrink-0 items-center gap-2 text-base font-semibold tracking-tight text-[var(--color-foreground)] transition-opacity hover:opacity-80"
          >
            <span
              aria-hidden
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-foreground)] text-[var(--color-background)] text-xs font-bold"
            >
              M
            </span>
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>

          {/* Desktop nav */}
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

          {/* Desktop right: locale switcher + CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <HeaderRight valuationLabel={t("marketing.header.valuation")} />
          </div>

          {/* Mobile hamburger */}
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

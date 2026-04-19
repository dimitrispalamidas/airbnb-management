import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { bookingUrl } from "@/lib/urls";
import { NavMenu, HeaderRight } from "./nav-menu";
import type { GroupData } from "./nav-menu";
import { MobileNav } from "./mobile-nav";

// Key order determines left/right column in the dropdown
const GROUP_KEYS: GroupData["items"][number]["key"][][] = [
  ["channel", "pricing", "photography", "guests"],   // left column
  ["cleaning", "maintenance", "compliance", "reporting"], // right column
];

export async function Header() {
  const t = await getTranslations();
  const locale = await getLocale();
  const propertiesHref = bookingUrl(locale, "/properties");

  // Serializable string records only — icons live in the client component
  const serviceItems: Record<string, { title: string; desc: string }> = {};
  const allKeys = GROUP_KEYS.flat();
  for (const k of allKeys) {
    serviceItems[k] = {
      title: t(`marketing.services.items.${k}.title`),
      desc: t(`marketing.services.items.${k}.desc`),
    };
  }

  const groupLabels =
    locale === "el"
      ? ["Κρατήσεις & Marketing", "Λειτουργίες & Compliance"]
      : ["Bookings & Marketing", "Operations & Compliance"];

  const serviceGroups: GroupData[] = GROUP_KEYS.map((keys, i) => ({
    label: groupLabels[i],
    items: keys.map((key) => ({ key, href: "/services" })),
  }));

  const mobileLinks = [
    { href: "/services" as const, label: t("nav.services") },
    { href: "/about" as const, label: t("nav.about") },
    { href: "/blog" as const, label: t("nav.blog") },
    { href: "/contact" as const, label: t("nav.contact") },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-[var(--color-border)]/60">
      <div className="container-prose flex h-16 items-center justify-between gap-6 md:h-18">
        {/* Logo */}
        <Link
          href="/"
          className="flex flex-shrink-0 items-center gap-2 text-base font-semibold tracking-tight text-[var(--color-foreground)] hover:opacity-80"
        >
          <span
            aria-hidden
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-foreground)] text-[var(--color-background)] text-xs font-bold"
          >
            M
          </span>
          {publicEnv.NEXT_PUBLIC_SITE_NAME}
        </Link>

        {/* Desktop mega-menu — client component, receives only plain data */}
        <NavMenu
          locale={locale}
          propertiesHref={propertiesHref}
          valuationLabel={t("marketing.header.valuation")}
          propertiesLabel={t("nav.properties")}
          adminLabel={t("nav.admin")}
          servicesLabel={t("nav.services")}
          blogLabel={t("nav.blog")}
          aboutLabel={t("nav.about")}
          contactLabel={t("nav.contact")}
          homeLabel={t("nav.home")}
          serviceGroups={serviceGroups}
          serviceItems={serviceItems}
        />

        {/* Desktop right: locale switcher + CTA */}
        <HeaderRight valuationLabel={t("marketing.header.valuation")} />

        {/* Mobile hamburger */}
        <MobileNav
          links={mobileLinks}
          ownersLabel={t("marketing.header.valuation")}
          propertiesLabel={t("nav.properties")}
          propertiesHref={propertiesHref}
          adminLabel={t("nav.admin")}
        />
      </div>
    </header>
  );
}

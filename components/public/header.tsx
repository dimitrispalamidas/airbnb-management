import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";
import { publicEnv } from "@/lib/env";

export async function Header() {
  const t = await getTranslations();

  const links = [
    { href: "/services", label: t("nav.services") },
    { href: "/properties", label: t("nav.properties") },
    { href: "/blog", label: t("nav.blog") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ] as const;

  return (
    <header className="sticky top-0 z-50 glass border-b border-[var(--color-border)]">
      <div className="container-prose flex h-16 items-center justify-between gap-6 md:h-20">
        <Link
          href="/"
          className="font-serif text-xl tracking-tight text-[var(--color-foreground)] hover:opacity-80"
        >
          {publicEnv.NEXT_PUBLIC_SITE_NAME}
        </Link>

        <nav
          aria-label={t("nav.home")}
          className="hidden items-center gap-8 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-[var(--color-foreground)] hover:text-[var(--color-primary)] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LocaleSwitcher />
          <Button asChild variant="dark" size="sm">
            <Link href="/contact">{t("nav.owners")}</Link>
          </Button>
        </div>

        <MobileNav links={links} ownersLabel={t("nav.owners")} />
      </div>
    </header>
  );
}

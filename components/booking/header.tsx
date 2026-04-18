import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/public/locale-switcher";
import { publicEnv } from "@/lib/env";
import { marketingUrl } from "@/lib/urls";
import { ArrowUpRight } from "lucide-react";

export async function BookingHeader() {
  const t = await getTranslations();
  const locale = await getLocale();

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
          aria-label={t("nav.properties")}
          className="hidden items-center gap-6 md:flex"
        >
          <Link
            href="/properties"
            className="text-sm text-[var(--color-foreground)] hover:text-[var(--color-primary)] transition-colors"
          >
            {t("nav.properties")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher className="hidden sm:inline-flex" />
          <a
            href={marketingUrl(locale, "/contact")}
            className="hidden md:inline-flex items-center gap-1 text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
          >
            {t("nav.owners")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}

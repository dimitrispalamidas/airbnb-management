import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { marketingUrl } from "@/lib/urls";
import { CookieSettingsButton } from "@/components/public/cookie-consent";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

export async function BookingFooter() {
  const t = await getTranslations();
  const locale = await getLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-muted)]">
      <div className="container-prose grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link
            href="/"
            className="font-serif text-2xl tracking-tight text-[var(--color-foreground)]"
          >
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-muted-foreground)]">
            {t("footer.tagline")}
          </p>
          <p className="mt-6 text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
            {t("footer.memberOf")}
          </p>
        </div>

        <div>
          <p className="kicker mb-4">{t("footer.explore")}</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                href="/properties"
                className="hover:text-[var(--color-primary)]"
              >
                {t("nav.properties")}
              </Link>
            </li>
            <li>
              <a
                href={marketingUrl(locale, "/about")}
                className="inline-flex items-center gap-1 hover:text-[var(--color-primary)]"
              >
                {t("nav.about")}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href={marketingUrl(locale, "/contact")}
                className="inline-flex items-center gap-1 hover:text-[var(--color-primary)]"
              >
                {t("nav.contact")}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="kicker mb-4">{t("footer.legal")}</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                href="/legal/privacy"
                className="hover:text-[var(--color-primary)]"
              >
                {t("footer.privacy")}
              </Link>
            </li>
            <li>
              <Link
                href="/legal/terms"
                className="hover:text-[var(--color-primary)]"
              >
                {t("footer.terms")}
              </Link>
            </li>
            <li>
              <Link
                href="/legal/cookies"
                className="hover:text-[var(--color-primary)]"
              >
                {t("footer.cookies")}
              </Link>
            </li>
          </ul>
          <ul className="mt-6 space-y-2.5 text-sm text-[var(--color-muted-foreground)]">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <a
                href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`}
                className="hover:text-[var(--color-foreground)]"
              >
                {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <a
                href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                className="hover:text-[var(--color-foreground)]"
              >
                {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--color-border)]">
        <div className="container-prose flex flex-col gap-2 py-6 text-xs text-[var(--color-muted-foreground)] md:flex-row md:items-center md:justify-between">
          <span>
            © {year} {publicEnv.NEXT_PUBLIC_SITE_NAME}. {t("footer.rights")}
          </span>
          <span className="flex items-center gap-3">
            <CookieSettingsButton />
            <span aria-hidden>·</span>
            <a
              href="https://www.dimitrispalamidas.com"
              target="_blank"
              rel="noopener"
              className="hover:text-[var(--color-foreground)] transition-colors"
            >
              Built by Dimitris Palamidas
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

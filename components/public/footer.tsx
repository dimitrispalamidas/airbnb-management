import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { bookingUrl } from "@/lib/urls";
import { CookieSettingsButton } from "@/components/public/cookie-consent";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

export async function Footer() {
  const t = await getTranslations();
  const locale = await getLocale();
  const year = new Date().getFullYear();

  const services = [
    { key: "channel", href: "/services" },
    { key: "pricing", href: "/services" },
    { key: "photography", href: "/services" },
    { key: "guests", href: "/services" },
    { key: "compliance", href: "/services" },
  ] as const;

  const company = [
    { href: "/about", label: t("nav.about") },
    { href: "/services", label: t("nav.services") },
    { href: "/blog", label: t("nav.blog") },
    { href: "/contact", label: t("nav.contact") },
  ] as const;

  const areas = [
    "kalamata",
    "stoupa",
    "kardamyli",
    "koroni",
    "pylos",
    "finikounta",
  ] as const;

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-muted)]">
      {/* Newsletter band */}
      <div className="border-b border-[var(--color-border)]">
        <div className="container-prose grid gap-10 py-14 md:grid-cols-2 md:items-center md:py-20">
          <div>
            <p className="kicker mb-4">{t("marketing.footer.newsletter.title")}</p>
            <h3 className="display-3 max-w-md">
              {t("marketing.footer.newsletter.subtitle")}
            </h3>
          </div>
          <NewsletterForm
            placeholder={t("marketing.footer.newsletter.placeholder")}
            submitLabel={t("marketing.footer.newsletter.submit")}
            consent={t("marketing.footer.newsletter.consent")}
          />
        </div>
      </div>

      {/* Main footer grid */}
      <div className="container-prose grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[var(--color-foreground)]"
          >
            <span
              aria-hidden
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-foreground)] text-[var(--color-background)] text-xs font-bold"
            >
              M
            </span>
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-muted-foreground)]">
            {t("marketing.footer.tagline")}
          </p>
          <ul className="mt-6 space-y-3 text-sm text-[var(--color-muted-foreground)]">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4" />
              <a
                href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`}
                className="hover:text-[var(--color-foreground)]"
              >
                {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4" />
              <a
                href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                className="hover:text-[var(--color-foreground)]"
              >
                {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4" />
              <span>Καλαμάτα, Μεσσηνία</span>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="kicker mb-4">{t("marketing.footer.services")}</p>
          <ul className="space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.key}>
                <Link
                  href={s.href}
                  className="text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
                >
                  {t(`marketing.services.items.${s.key}.title`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="kicker mb-4">{t("marketing.footer.company")}</p>
          <ul className="space-y-2.5 text-sm">
            {company.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
                >
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={bookingUrl(locale, "/properties")}
                className="inline-flex items-center gap-1 text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
              >
                {t("nav.properties")}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="kicker mb-4">{t("marketing.footer.areas")}</p>
          <ul className="space-y-2.5 text-sm">
            {areas.map((a) => (
              <li key={a} className="text-[var(--color-foreground)]/80">
                {t(`marketing.footer.areasList.${a}`)}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="kicker mb-4">{t("footer.legal")}</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                href="/legal/privacy"
                className="text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
              >
                {t("footer.privacy")}
              </Link>
            </li>
            <li>
              <Link
                href="/legal/terms"
                className="text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
              >
                {t("footer.terms")}
              </Link>
            </li>
            <li>
              <Link
                href="/legal/cookies"
                className="text-[var(--color-foreground)]/80 hover:text-[var(--color-accent-deep)]"
              >
                {t("footer.cookies")}
              </Link>
            </li>
            <li>
              <CookieSettingsButton />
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
            <span>{t("footer.memberOf")}</span>
            <span aria-hidden>·</span>
            <span>Made with care in Messinia</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

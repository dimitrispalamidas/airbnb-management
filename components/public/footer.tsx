import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { CookieSettingsButton } from "@/components/public/cookie-consent";
import { Mail, MapPin, Phone } from "lucide-react";

export async function Footer() {
  const t = await getTranslations();
  const year = new Date().getFullYear();

  const nav = [
    { href: "/#services", label: "Υπηρεσίες" },
    { href: "/#how-it-works", label: "Πώς λειτουργεί" },
    { href: "/#pricing", label: "Τιμολόγηση" },
    { href: "/#about", label: "Συχνές ερωτήσεις" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Επικοινωνία" },
  ] as const;

  return (
    <footer className="border-t bg-muted">
      <div className="container-prose grid gap-12 py-14 md:grid-cols-2">
        {/* Brand + contact */}
        <div>
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground"
          >
            <span
              aria-hidden
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background text-xs font-bold"
            >
              M
            </span>
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Ολοκληρωμένη διαχείριση βραχυχρόνιας μίσθωσης στη Μεσσηνία.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0" />
              <a href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`} className="hover:text-foreground transition-colors">
                {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0" />
              <a href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`} className="hover:text-foreground transition-colors">
                {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>Καλαμάτα, Μεσσηνία</span>
            </li>
          </ul>
        </div>

        {/* Nav links */}
        <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
          <div>
            <p className="kicker mb-4">Πλοήγηση</p>
            <ul className="space-y-2.5 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="kicker mb-4">{t("footer.legal")}</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/legal/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.cookies")}
                </Link>
              </li>
              <li>
                <CookieSettingsButton />
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="container-prose flex flex-col gap-2 py-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© {year} {publicEnv.NEXT_PUBLIC_SITE_NAME}. {t("footer.rights")}</span>
          <span>Made with care in Messinia</span>
        </div>
      </div>
    </footer>
  );
}

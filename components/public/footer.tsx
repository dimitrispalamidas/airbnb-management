import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { publicEnv } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { CookieSettingsButton } from "@/components/public/cookie-consent";
import { Mail, MapPin, Phone } from "lucide-react";

const CTA_BG =
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80";

export async function Footer() {
  const t = await getTranslations();
  const year = new Date().getFullYear();

  const nav = [
    { href: "/#services", label: "Υπηρεσίες" },
    { href: "/#how-it-works", label: "Πώς λειτουργεί" },
    { href: "/#pricing", label: "Τιμολόγηση" },
    { href: "/contact", label: "Επικοινωνία" },
  ] as const;

  return (
    <footer className="bg-background p-10">
      <div className="mx-auto w-full max-w-[96rem] rounded-[1.75rem] bg-muted p-3 md:p-4">
        {/* ── CTA card (dark, rounded, with image) ── */}
        <div
          className="relative overflow-hidden rounded-2xl text-background"
          style={{
            backgroundImage: `url(${CTA_BG})`,
            backgroundSize: "cover",
            backgroundPosition: "center 75%",
          }}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/15"
          />
          <div className="relative grid min-h-[220px] items-center gap-6 px-6 py-10 md:min-h-[260px] md:grid-cols-12 md:px-12 md:py-12">
            <div className="md:col-span-7 lg:col-span-6">
              <h2 className="mb-3 text-balance text-[30px] font-semibold leading-[1.1] tracking-tight text-white md:text-[38px] lg:text-[42px]">
                {t("marketing.footer.cta.titleBase")}{" "}
                <span className="text-primary">
                  {t("marketing.footer.cta.titleAccent")}
                </span>
              </h2>
              <p className="mt-9 max-w-md text-[clamp(1rem,1.2vw,1.125rem)] leading-[1.65] text-white">
                {t("marketing.footer.cta.subtitle")}
              </p>

              <div className="mt-6">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-background px-7 text-foreground hover:bg-primary hover:text-primary-foreground"
                >
                  <Link href="/contact">
                    {t("marketing.footer.cta.primary")}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer columns ── */}
        <div className="grid gap-10 px-2 pt-12 pb-2 md:grid-cols-12 md:gap-8 md:px-8 md:pt-14 lg:px-10">
          {/* Brand + tagline */}
          <div className="md:col-span-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground"
            >
              <span
                aria-hidden
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold"
              >
                M
              </span>
              {publicEnv.NEXT_PUBLIC_SITE_NAME}
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted-foreground">
              {t("marketing.footer.tagline")}
            </p>
          </div>

          {/* Useful links */}
          <div className="md:col-span-3">
            <p className="mb-4 text-[15px] font-semibold text-foreground">
              Πλοήγηση
            </p>
            <ul className="space-y-2.5 text-[14px]">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-foreground/75 hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get In Touch */}
          <div className="md:col-span-3">
            <p className="mb-4 text-[15px] font-semibold text-foreground">
              Επικοινωνία
            </p>
            <ul className="space-y-3 text-[14px]">
              <li className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Mail className="h-4 w-4" />
                </span>
                <a
                  href={`mailto:${publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}`}
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  {publicEnv.NEXT_PUBLIC_COMPANY_EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Phone className="h-4 w-4" />
                </span>
                <a
                  href={`tel:${publicEnv.NEXT_PUBLIC_COMPANY_PHONE.replace(/\s/g, "")}`}
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  {publicEnv.NEXT_PUBLIC_COMPANY_PHONE}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="text-foreground/80">Καλαμάτα, Μεσσηνία</span>
              </li>
            </ul>
          </div>

          {/* Newsletter — disabled until Brevo integration is set up */}
          {/* <div className="md:col-span-3">
            <p className="mb-4 text-[15px] font-semibold text-foreground">
              {t("marketing.footer.newsletter.title")}
            </p>
            <p className="mb-4 text-[14px] leading-relaxed text-muted-foreground">
              {t("marketing.footer.newsletter.subtitle")}
            </p>
            <form className="relative">
              <input
                aria-label={t("marketing.footer.newsletter.placeholder")}
                type="email"
                placeholder={t("marketing.footer.newsletter.placeholder")}
                className="h-12 w-full rounded-full border border-border bg-background pl-5 pr-[7.5rem] text-sm outline-none placeholder:text-muted-foreground focus:border-primary/40"
              />
              <Button
                type="submit"
                className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full px-4 text-sm"
              >
                {t("marketing.footer.newsletter.submit")}
              </Button>
            </form>
            <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
              {t("marketing.footer.newsletter.consent")}
            </p>
          </div> */}
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-10 flex flex-col gap-2 border-t border-foreground/10 px-2 pt-5 text-[13px] text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8 lg:px-10">
          <span>
            © {year} {publicEnv.NEXT_PUBLIC_SITE_NAME}. {t("footer.rights")}
          </span>
          <span className="flex items-center gap-4">
            <Link
              href="/legal/privacy"
              className="hover:text-foreground transition-colors"
            >
              {t("footer.privacy")}
            </Link>
            <Link
              href="/legal/terms"
              className="hover:text-foreground transition-colors"
            >
              {t("footer.terms")}
            </Link>
            <CookieSettingsButton />
            <a
              href="https://www.dimitrispalamidas.com"
              target="_blank"
              rel="noopener"
              className="hover:text-foreground transition-colors"
            >
              Built by Dimitris Palamidas
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

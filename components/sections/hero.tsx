import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { bookingUrl } from "@/lib/urls";
import { ArrowRight } from "lucide-react";

export async function Hero() {
  const t = await getTranslations("home.hero");
  const locale = await getLocale();

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src="https://images.unsplash.com/photo-1499678329028-101435549a4e?auto=format&fit=crop&w=2400&q=80"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-[var(--color-background)]" />
      </div>

      <div className="container-prose flex min-h-[88vh] flex-col justify-end pb-16 pt-32 md:pb-24">
        <p className="kicker text-white/85">{t("kicker")}</p>
        <h1 className="editorial-h1 mt-4 max-w-4xl text-white">{t("title")}</h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
          {t("subtitle")}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" variant="accent">
            <Link href="/contact">
              {t("ctaPrimary")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/40 text-white hover:bg-white/10"
          >
            <a href={bookingUrl(locale, "/properties")}>{t("ctaSecondary")}</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

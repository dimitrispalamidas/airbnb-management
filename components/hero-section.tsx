"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HeroChatMock } from "@/components/hero-chat-mock";

export default function HeroSection() {
  const t = useTranslations("marketing.hero");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--color-tint-warm)] to-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
      <div className="mx-auto w-full max-w-[90rem] px-5 md:px-6 flex min-h-[calc(100svh-15rem)] flex-col justify-center py-12 lg:py-16">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:gap-16">
          <div className="w-full text-center lg:w-[55%] lg:shrink-0 lg:text-left">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
              {t("badge")}
            </p>

            <h1 className="marketing-hero-h1 text-balance text-foreground">
              <span className="block">{t("title")}</span>
              <span className="mt-1 block text-primary">{t("titleAccent")}</span>
            </h1>

            <p className="marketing-hero-lead mt-6 max-w-md text-pretty lg:mx-0">
              {t("subtitle")}
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <Button size="lg" className="rounded-full px-7 shadow-sm hover:bg-primary hover:text-primary-foreground" asChild>
                <Link href="/contact">
                  {t("ctaPrimary")}
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-border/80 bg-background/80 px-7 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground hover:border-primary" asChild>
                <Link href="/#services">{t("ctaExploreServices")}</Link>
              </Button>
            </div>
          </div>

          <div className="flex w-full justify-center lg:w-[45%] lg:shrink-0 lg:justify-end">
            <HeroChatMock />
          </div>
        </div>
      </div>
    </section>
  );
}

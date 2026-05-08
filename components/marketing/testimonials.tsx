import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Handshake, LockKeyhole, Eye } from "lucide-react";

const ITEMS = ["founders", "rate", "transparency"] as const;

const ICONS = {
  founders: Handshake,
  rate: LockKeyhole,
  transparency: Eye,
} as const;

export async function TestimonialsSection() {
  const t = await getTranslations("marketing.testimonials");

  return (
    <section className="section surface-warm">
      <div className="container-prose">
        <div className="mb-12 max-w-2xl">
          <p className="kicker mb-4">{t("kicker")}</p>
          <h2 className="display-2 text-balance">{t("title")}</h2>
          <p className="lead mt-5">{t("subtitle")}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ITEMS.map((id) => {
            const Icon = ICONS[id];
            return (
              <article
                key={id}
                className="card-soft flex flex-col gap-5 p-6 md:p-8"
              >
                <div className="icon-chip icon-chip-lg">
                  <Icon className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base font-semibold leading-snug">
                    {t(`items.${id}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {t(`items.${id}.desc`)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Button asChild size="lg" variant="default" className="rounded-full px-7 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/contact">{t("cta")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

import { getLocale, getTranslations } from "next-intl/server";
import { Star } from "lucide-react";
import type { Locale } from "@/lib/supabase/types";

const TESTIMONIALS: Array<{
  quote: { el: string; en: string };
  author: string;
  role: { el: string; en: string };
}> = [
  {
    quote: {
      el: "Από τότε που μας ανέλαβαν, το ακίνητό μας στην Πάρο έχει 95% πληρότητα και μηδέν άγχος. Επαγγελματίες σε όλα.",
      en: "Since they took over our place in Paros, occupancy hit 95% with zero hassle. True professionals.",
    },
    author: "Νικόλας & Άννα Παπαδάκη",
    role: { el: "Ιδιοκτήτες — Πάρος", en: "Owners — Paros" },
  },
  {
    quote: {
      el: "Καθαρή επικοινωνία, διαφανές reporting και ουσιαστικό ενδιαφέρον. Η αλλαγή στα έσοδά μας ήταν άμεση.",
      en: "Clear communication, transparent reporting and genuine care. The income shift was immediate.",
    },
    author: "Maria Κωνσταντοπούλου",
    role: { el: "Ιδιοκτήτρια — Σαντορίνη", en: "Owner — Santorini" },
  },
  {
    quote: {
      el: "Beautifully designed apartment, seamless check-in, and the host always one message away. Five stars.",
      en: "Beautifully designed apartment, seamless check-in, and the host always one message away. Five stars.",
    },
    author: "James W.",
    role: { el: "Επισκέπτης — Αθήνα", en: "Guest — Athens" },
  },
];

export async function Testimonials() {
  const t = await getTranslations("home.testimonials");
  const locale = (await getLocale()) as Locale;

  return (
    <section className="bg-[var(--color-muted)]">
      <div className="container-prose py-24 md:py-32">
        <div className="max-w-2xl">
          <p className="kicker">{t("kicker")}</p>
          <h2 className="editorial-h2 mt-3">{t("title")}</h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((tt) => (
            <figure
              key={tt.author}
              className="flex flex-col gap-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-8"
            >
              <div
                className="flex gap-0.5 text-[var(--color-accent)]"
                aria-label="5 out of 5"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="font-serif text-xl leading-snug tracking-tight text-[var(--color-foreground)]">
                “{tt.quote[locale]}”
              </blockquote>
              <figcaption className="mt-auto">
                <p className="text-sm font-medium text-[var(--color-foreground)]">
                  {tt.author}
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">
                  {tt.role[locale]}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

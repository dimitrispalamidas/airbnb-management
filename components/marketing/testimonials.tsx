import { getTranslations } from "next-intl/server";
import { Quote, Star } from "lucide-react";

const ITEMS = ["maria", "kostas", "elena"] as const;

const AVATAR_BG: Record<(typeof ITEMS)[number], string> = {
  maria: "from-rose-200 to-orange-200",
  kostas: "from-sky-200 to-indigo-200",
  elena: "from-emerald-200 to-teal-200",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StarRow({ count = 5 }: { count?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function GoogleBadge({ rating, reviewCount }: { rating: string; reviewCount: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 shadow-sm">
      {/* Google G logo */}
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-base font-bold leading-none">{rating}</span>
          <StarRow />
        </div>
        <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">{reviewCount}</p>
      </div>
    </div>
  );
}

function AirbnbBadge({ rating, reviewCount }: { rating: string; reviewCount: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 shadow-sm">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden>
        <path d="M16 1C7.164 1 0 8.163 0 17c0 6.066 3.353 11.348 8.332 14.199L16 31l7.668-.801C28.647 28.348 32 23.066 32 17 32 8.163 24.836 1 16 1zm0 4.5c2.071 0 3.75 1.679 3.75 3.75S18.071 13 16 13s-3.75-1.679-3.75-3.75S13.929 5.5 16 5.5zm6.5 18.25c0 3.59-2.91 6.5-6.5 6.5s-6.5-2.91-6.5-6.5c0-2.5 1.25-4.65 3.18-5.87.47-.3 1.01-.46 1.57-.46h3.5c.56 0 1.1.16 1.57.46C21.25 19.1 22.5 21.25 22.5 23.75z" fill="#FF385C"/>
      </svg>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-base font-bold leading-none">{rating}</span>
          <StarRow />
        </div>
        <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">{reviewCount}</p>
      </div>
    </div>
  );
}

export async function TestimonialsSection() {
  const t = await getTranslations("marketing.testimonials");

  return (
    <section className="section">
      <div className="container-prose">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="kicker mb-4">{t("kicker")}</p>
            <h2 className="display-2 text-balance">{t("title")}</h2>
          </div>
          {/* Rating badges */}
          <div className="flex flex-wrap gap-3">
            <GoogleBadge rating="4.9" reviewCount={t("googleReviews")} />
            <AirbnbBadge rating="4.95" reviewCount={t("airbnbReviews")} />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ITEMS.map((id) => {
            const name = t(`items.${id}.name`);
            return (
              <article
                key={id}
                className="card-soft flex flex-col gap-5 p-6 md:p-7"
              >
                <div className="flex items-start justify-between">
                  <Quote className="h-7 w-7 text-[var(--color-accent)]" />
                  <StarRow />
                </div>
                <p className="text-base leading-relaxed text-[var(--color-foreground)]">
                  {t(`items.${id}.quote`)}
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${AVATAR_BG[id]} text-sm font-semibold text-[var(--color-foreground)]`}
                    >
                      {getInitials(name)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="text-xs text-[var(--color-muted-foreground)]">
                        {t(`items.${id}.role`)}
                      </p>
                    </div>
                  </div>
                  <span className="pill">{t(`items.${id}.uplift`)}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

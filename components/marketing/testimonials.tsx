import { getTranslations } from "next-intl/server";
import { Quote } from "lucide-react";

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

export async function TestimonialsSection() {
  const t = await getTranslations("marketing.testimonials");

  return (
    <section className="section">
      <div className="container-prose">
        <div className="mb-12 max-w-3xl">
          <p className="kicker mb-4">{t("kicker")}</p>
          <h2 className="display-2 text-balance">{t("title")}</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ITEMS.map((id) => {
            const name = t(`items.${id}.name`);
            return (
              <article
                key={id}
                className="card-soft flex flex-col gap-5 p-6 md:p-7"
              >
                <Quote className="h-7 w-7 text-[var(--color-accent)]" />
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

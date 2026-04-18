import { useTranslations } from "next-intl";

const SECTION_KEYS: Record<"privacy" | "terms" | "cookies", readonly string[]> = {
  privacy: ["controller", "data", "purposes", "retention", "rights", "contact"],
  terms: ["booking", "payment", "cancellation", "checkin", "liability", "law"],
  cookies: ["necessary", "analytics", "manage"],
};

export function LegalPage({
  document,
  lastUpdated,
}: {
  document: "privacy" | "terms" | "cookies";
  lastUpdated: string;
}) {
  const t = useTranslations(`legal.${document}`);
  const tCommon = useTranslations("legal");

  return (
    <article className="container-prose max-w-3xl pb-24 pt-12 md:pt-16">
      <header>
        <p className="kicker mb-3">{tCommon("lastUpdated")} · {lastUpdated}</p>
        <h1 className="editorial-h1">{t("title")}</h1>
        <p className="mt-4 text-base text-[var(--color-muted-foreground)]">
          {t("intro")}
        </p>
      </header>

      <div className="mt-12 space-y-10">
        {SECTION_KEYS[document].map((key) => (
          <section key={key}>
            <h2 className="font-serif text-2xl tracking-tight">
              {t(`sections.${key}.title`)}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--color-muted-foreground)]">
              {t(`sections.${key}.body`)}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

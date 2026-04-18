import { getTranslations } from "next-intl/server";

export async function Stats() {
  const t = await getTranslations("home.stats");

  const stats = [
    { value: "120+", label: t("properties") },
    { value: "92%", label: t("occupancy") },
    { value: "4.9", label: t("rating") },
    { value: "+38%", label: t("income") },
  ];

  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-card)]">
      <div className="container-prose grid grid-cols-2 gap-8 py-14 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center md:text-left">
            <p className="font-serif text-4xl tracking-tight md:text-5xl">
              {s.value}
            </p>
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

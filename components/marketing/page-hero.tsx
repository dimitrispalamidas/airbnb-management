export function MarketingPageHero({
  kicker,
  title,
  subtitle,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-background)]">
      <div className="absolute inset-0 mesh-bg opacity-60" aria-hidden />
      <div className="container-prose relative pt-16 pb-20 md:pt-24 md:pb-28">
        {kicker ? <p className="kicker mb-5">{kicker}</p> : null}
        <h1 className="editorial-h1 max-w-4xl text-balance">{title}</h1>
        {subtitle ? <p className="lead mt-6 max-w-2xl">{subtitle}</p> : null}
      </div>
    </section>
  );
}

import { cn } from "@/lib/utils";

export function PageHero({
  kicker,
  title,
  subtitle,
  className,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "border-b border-[var(--color-border)] bg-[var(--color-card)]",
        className,
      )}
    >
      <div className="container-prose py-20 md:py-28">
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h1 className="editorial-h1 mt-3 max-w-4xl">{title}</h1>
        {subtitle ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--color-muted-foreground)] md:text-lg">
            {subtitle}
          </p>
        ) : null}
      </div>
    </section>
  );
}

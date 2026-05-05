import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const STEP_KEYS = ["demo", "optimize", "manage", "track"] as const;

export default async function HowItWorks() {
  const t = await getTranslations("marketing.process");

  return (
    <section id="how-it-works" className="bg-muted py-20 md:py-28">
      <div className="mx-auto w-full max-w-[90rem] px-5 md:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-2 text-center">
          <p className="text-xs font-medium text-foreground">
            {t("kicker")}
          </p>
          <h2 className="text-balance text-[46px] font-semibold leading-tight tracking-tight text-foreground">
            {t("titleBase")}{" "}
            <span className="text-primary">{t("titleAccent")}</span>
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-12 md:gap-6">
          {STEP_KEYS.map((step) => (
            <StepCard
              key={step}
              className={cn(
                step === "track" ? "md:col-span-6" : "md:col-span-4",
              )}
              number={t(`cards.${step}.number`)}
              title={t(`cards.${step}.title`)}
              description={t(`cards.${step}.desc`)}
            />
          ))}

          <Card
            variant="outline"
            className="group flex min-h-44 flex-col justify-center rounded-2xl border-0 bg-card shadow-sm transition-colors duration-300 hover:bg-primary hover:text-primary-foreground md:col-span-6"
          >
            <CardHeader className="gap-2 p-6 pb-4 md:p-7 md:pb-4">
              <CardTitle className="text-[22px] font-semibold leading-tight">
                {t("cta.titleBase")}{" "}
                <span className="text-primary transition-colors duration-300 group-hover:text-primary-foreground">
                  {t("cta.titleAccent")}
                </span>
              </CardTitle>
              <CardDescription className="max-w-md text-[18px] leading-relaxed text-foreground/80 transition-colors duration-300 group-hover:text-primary-foreground/85">
                {t("cta.desc")}
              </CardDescription>
            </CardHeader>
            <CardFooter className="p-6 pt-0 md:p-7 md:pt-0">
              <Button
                asChild
                className="h-14 px-10 text-[16px] transition-colors duration-300 hover:bg-primary-foreground hover:text-primary"
              >
                <Link href="/contact">{t("cta.button")}</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}

function StepCard({
  number,
  title,
  description,
  className,
}: {
  number: string;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <Card
      variant="outline"
      className={cn(
        "group min-h-44 rounded-2xl border-0 bg-card shadow-sm transition-colors duration-300 hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    >
      <CardHeader className="gap-5 p-6 md:p-7">
        <span
          className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors duration-300 group-hover:bg-primary-foreground group-hover:text-primary"
        >
          {number}
        </span>
        <div className="flex flex-col gap-2">
          <CardTitle className="text-[22px] font-semibold leading-tight">
            {title}
          </CardTitle>
          <CardDescription
            className="text-[18px] leading-relaxed text-foreground/80 transition-colors duration-300 group-hover:text-primary-foreground/85"
          >
            {description}
          </CardDescription>
        </div>
      </CardHeader>
    </Card>
  );
}

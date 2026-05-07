"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type FAQItem = { q: string; a: string };

const FAQ_ICONS: readonly IconName[] = [
  "wallet",
  "scroll-text",
  "calendar-clock",
  "key-round",
  "wrench",
  "globe",
];

export default function FAQs() {
  const t = useTranslations("marketing.faq");
  const items = t.raw("items") as ReadonlyArray<FAQItem>;

  return (
    <section
      id="about"
      className="bg-muted dark:bg-background scroll-py-16 py-20 md:scroll-py-32 md:py-32"
    >
      <div className="mx-auto w-full max-w-[90rem] px-5 md:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:gap-16">
          <div className="md:w-1/3">
            <div className="sticky top-20">
              <p className="text-primary text-sm font-semibold tracking-wide uppercase">
                {t("kicker")}
              </p>
              <h2 className="mt-3 text-balance text-[46px] font-semibold leading-tight tracking-tight">
                {t("title")}
              </h2>
              <p className="lead mt-5">
                {t("subtitle")}{" "}
                <Link
                  href="/contact"
                  className="text-primary font-medium hover:underline"
                >
                  {t("contactCta")}
                </Link>
              </p>
            </div>
          </div>
          <div className="md:w-2/3">
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-2"
              defaultValue="item-0"
            >
              {items.map((item, idx) => {
                const icon = FAQ_ICONS[idx % FAQ_ICONS.length];
                const value = `item-${idx}`;
                return (
                  <AccordionItem
                    key={value}
                    value={value}
                    className="bg-background shadow-xs rounded-lg border px-4 last:border-b"
                  >
                    <AccordionTrigger className="cursor-pointer items-center py-5 hover:no-underline">
                      <div className="flex items-center gap-3">
                        <div className="flex size-6">
                          <DynamicIcon
                            name={icon}
                            className="m-auto size-4"
                          />
                        </div>
                        <span className="text-base text-left">{item.q}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-5">
                      <div className="text-muted-foreground px-9">
                        <p className="text-base leading-relaxed">{item.a}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}

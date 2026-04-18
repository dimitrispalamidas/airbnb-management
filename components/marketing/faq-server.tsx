import { getTranslations } from "next-intl/server";
import { FaqSection } from "./faq";

export async function FaqSectionServer() {
  const t = await getTranslations("marketing.faq");
  const items = t.raw("items") as Array<{ q: string; a: string }>;

  return (
    <FaqSection kicker={t("kicker")} title={t("title")} items={items} />
  );
}

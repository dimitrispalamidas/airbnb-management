import { getTranslations } from "next-intl/server";
import {
  Camera,
  Globe2,
  HeadphonesIcon,
  LineChart,
  Sparkles,
  Wrench,
  Receipt,
  LayoutDashboard,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const SERVICES = [
  { key: "channel", icon: Globe2, span: "md:col-span-2" },
  { key: "pricing", icon: LineChart, span: "" },
  { key: "photography", icon: Camera, span: "" },
  { key: "guests", icon: HeadphonesIcon, span: "" },
  { key: "cleaning", icon: Sparkles, span: "" },
  { key: "maintenance", icon: Wrench, span: "" },
  { key: "compliance", icon: Receipt, span: "md:col-span-2" },
  { key: "reporting", icon: LayoutDashboard, span: "" },
] as const;

export async function ServicesBento() {
  const t = await getTranslations("marketing.services");

  return (
    <section className="section">
      <div className="container-prose">
        <div className="mb-12 max-w-3xl md:mb-16">
          <p className="kicker mb-4">{t("kicker")}</p>
          <h2 className="display-2 text-balance">
            {t("title")}{" "}
            <span className="text-[var(--color-accent-deep)]">
              {t("titleAccent")}
            </span>
          </h2>
          <p className="lead mt-5">{t("subtitle")}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          {SERVICES.map(({ key, icon: Icon, span }) => (
            <Card
              key={key}
              className={`group relative ring-foreground/5 transition-all hover:-translate-y-0.5 hover:ring-foreground/15 ${span}`}
            >
              <CardHeader>
                <span className="icon-chip mb-1">
                  <Icon className="h-5 w-5" />
                </span>
                <CardTitle className="text-lg">
                  {t(`items.${key}.title`)}
                </CardTitle>
                <CardDescription>{t(`items.${key}.desc`)}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

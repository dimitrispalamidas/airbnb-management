import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { bookingUrl, surfaceForHost } from "@/lib/urls";

export default async function LocaleNotFound() {
  const t = await getTranslations("errors");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const locale = await getLocale();

  const reqHeaders = await headers();
  const surface = surfaceForHost(reqHeaders.get("host"));

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6 py-24">
      <div className="max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted-foreground)]">
          404
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">
          {t("notFound")}
        </h1>
        <p className="mt-4 text-base text-[var(--color-muted-foreground)]">
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link href="/">{tNav("home")}</Link>
          </Button>
          {surface === "booking" ? (
            <Button asChild variant="outline">
              <Link href="/properties">{tCommon("viewAll")}</Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <a href={bookingUrl(locale, "/properties")}>
                {tCommon("viewAll")}
              </a>
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

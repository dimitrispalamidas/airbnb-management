import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
import { marketingUrl } from "@/lib/urls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BlogGrid } from "@/components/blog/blog-grid";
import type { Locale } from "@/lib/supabase/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "nav" });
  return {
    title: t("journalTitle"),
    description: t("journalSubtitle"),
    alternates: {
      canonical: marketingUrl(locale, "/blog"),
      languages: {
        el: marketingUrl("el", "/blog"),
        en: marketingUrl("en", "/blog"),
      },
    },
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "nav" });
  const localeKey = locale as Locale;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";
  const posts = listPosts();
  const [featured, ...rest] = posts;

  const catLabels: Record<string, string> = {
    news: t("blogCatNews"),
    market: t("blogCatMarket"),
    legal: t("blogCatLegal"),
  };

  return (
    <section className="section-tight">
      <div className="container-prose flex flex-col gap-14">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <h1 className="editorial-h1 max-w-2xl text-balance">
            {t("journalSubtitle")}
          </h1>
        </div>

        <Separator />

        {/* Featured post */}
        {featured ? (
          <Link href={`/blog/${featured.slug}`} className="group block">
            <Card className="overflow-hidden p-0 shadow-soft transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-float">
              <div className="grid md:grid-cols-2">
                <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[360px]">
                  <Image
                    src={featured.coverImage}
                    alt={featured.title[localeKey]}
                    fill
                    priority
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <div className="flex flex-col justify-center gap-5 p-8 md:p-12">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="rounded-full bg-primary px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                      {t("blogFeatured")}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-accent-soft px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary"
                    >
                      {catLabels[featured.category] ?? featured.category}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(featured.date, localeCode)}
                    </span>
                  </div>
                  <h2 className="editorial-h2 text-balance transition-colors duration-200 group-hover:text-primary">
                    {featured.title[localeKey]}
                  </h2>
                  <p className="lead max-w-md text-balance">
                    {featured.excerpt[localeKey]}
                  </p>
                  <Button
                    size="lg"
                    className="mt-1 w-fit rounded-full px-7"
                    tabIndex={-1}
                  >
                    {t("blogReadMore")}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </Link>
        ) : null}

        {/* Grid with tabs */}
        {rest.length > 0 ? (
          <div className="flex flex-col gap-6">
            <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
              {t("blogMoreArticles")}
            </h2>
            <BlogGrid
              posts={rest.map((p) => ({
                slug: p.slug,
                date: p.date,
                title: p.title,
                excerpt: p.excerpt,
                category: p.category,
                coverImage: p.coverImage,
              }))}
              locale={localeKey}
              localeCode={localeCode}
              readMore={t("blogReadMore")}
              catAll={t("blogCatAll")}
              catLabels={catLabels}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

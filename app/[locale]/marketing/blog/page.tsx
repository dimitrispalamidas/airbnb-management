import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
import { marketingUrl } from "@/lib/urls";
import { MarketingPageHero } from "@/components/marketing/page-hero";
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

  return (
    <>
      <MarketingPageHero
        kicker={t("journalTitle")}
        title={t("journalTitle")}
        subtitle={t("journalSubtitle")}
      />

      <section className="section-tight">
        <div className="container-prose">
          {featured ? (
            <Link
              href={`/blog/${featured.slug}`}
              className="card-float group mb-10 flex flex-col gap-6 p-8 md:flex-row md:items-end md:justify-between md:gap-12 md:p-12"
            >
              <div className="flex-1">
                <span className="pill mb-4">Featured</span>
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  {formatDate(featured.date, localeCode)}
                </p>
                <h2 className="display-3 mt-3 max-w-2xl text-balance group-hover:text-[var(--color-accent-deep)]">
                  {featured.title[localeKey]}
                </h2>
                <p className="lead mt-4 max-w-2xl">
                  {featured.excerpt[localeKey]}
                </p>
              </div>
              <span className="icon-chip-lg flex-shrink-0 transition-transform group-hover:rotate-12">
                <ArrowUpRight className="h-6 w-6" />
              </span>
            </Link>
          ) : null}

          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="card-soft group flex h-full flex-col gap-4 p-6"
                >
                  <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
                    {formatDate(post.date, localeCode)}
                  </p>
                  <h3 className="text-xl font-semibold tracking-tight group-hover:text-[var(--color-accent-deep)]">
                    {post.title[localeKey]}
                  </h3>
                  <p className="mt-auto text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {post.excerpt[localeKey]}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-accent-deep)]">
                    Διάβασε
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

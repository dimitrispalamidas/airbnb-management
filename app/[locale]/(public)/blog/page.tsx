import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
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
      canonical: `/${locale}/blog`,
      languages: { el: "/el/blog", en: "/en/blog" },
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

  return (
    <section className="container-prose max-w-3xl pb-24 pt-12 md:pt-16">
      <header>
        <p className="kicker mb-3">{t("journalTitle")}</p>
        <h1 className="editorial-h1">{t("journalTitle")}</h1>
        <p className="mt-4 text-base text-[var(--color-muted-foreground)]">
          {t("journalSubtitle")}
        </p>
      </header>

      <ul className="mt-12 space-y-10">
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-[var(--color-border)] pt-10 first:border-t-0 first:pt-0">
            <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
              {formatDate(post.date, localeCode)}
            </p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight md:text-3xl">
              <Link
                href={`/blog/${post.slug}`}
                className="hover:text-[var(--color-primary)]"
              >
                {post.title[localeKey]}
              </Link>
            </h2>
            <p className="mt-3 text-base text-[var(--color-muted-foreground)]">
              {post.excerpt[localeKey]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getPost, listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";

export function generateStaticParams() {
  const posts = listPosts();
  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const post = getPost(slug);
  if (!post) return { title: "Not found" };
  const localeKey = locale as Locale;
  return {
    title: post.title[localeKey],
    description: post.excerpt[localeKey],
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages: {
        el: `/el/blog/${slug}`,
        en: `/en/blog/${slug}`,
      },
    },
    openGraph: {
      title: post.title[localeKey],
      description: post.excerpt[localeKey],
      type: "article",
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const post = getPost(slug);
  if (!post) notFound();

  const localeKey = locale as Locale;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";
  const Module = await post.load[localeKey]();
  const Content = Module.default;

  return (
    <article className="container-prose max-w-3xl pb-24 pt-12 md:pt-16">
      <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
        <Link href="/blog" className="hover:text-[var(--color-foreground)]">
          ← Journal
        </Link>
      </p>
      <header className="mt-6">
        <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
          {formatDate(post.date, localeCode)}
        </p>
        <h1 className="editorial-h1 mt-2">{post.title[localeKey]}</h1>
      </header>
      <div className="mt-10">
        <Content />
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getPost, listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
import { marketingUrl } from "@/lib/urls";
import { CtaBanner } from "@/components/marketing/cta-banner";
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
      canonical: marketingUrl(locale, `/blog/${slug}`),
      languages: {
        el: marketingUrl("el", `/blog/${slug}`),
        en: marketingUrl("en", `/blog/${slug}`),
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
    <>
      <article className="container-prose max-w-3xl pt-14 pb-20 md:pt-20">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-foreground)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Journal
        </Link>

        <header className="mt-10 border-b border-[var(--color-border)] pb-10">
          <p className="text-xs uppercase tracking-wider text-[var(--color-muted-foreground)]">
            {formatDate(post.date, localeCode)}
          </p>
          <h1 className="display-2 mt-3 text-balance">
            {post.title[localeKey]}
          </h1>
        </header>

        <div className="mt-12">
          <Content />
        </div>
      </article>

      <CtaBanner />
    </>
  );
}

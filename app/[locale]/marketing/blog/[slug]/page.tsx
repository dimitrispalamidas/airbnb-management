import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getPost, listPosts } from "@/content/blog/posts";
import { formatDate } from "@/lib/utils";
import { marketingUrl } from "@/lib/urls";
import { Badge } from "@/components/ui/badge";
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

  const t = await getTranslations({ locale, namespace: "nav" });
  const localeKey = locale as Locale;
  const localeCode = locale === "el" ? "el-GR" : "en-GB";

  const catLabels: Record<string, string> = {
    news: t("blogCatNews"),
    market: t("blogCatMarket"),
    legal: t("blogCatLegal"),
  };

  const Module = await post.load[localeKey]();
  const Content = Module.default;

  return (
    <>
      <article className="pb-24 pt-12 md:pt-16">
        {/* Back link */}
        <div className="container-prose max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("blogBack")}
          </Link>
        </div>

        {/* Cover image */}
        {post.coverImage ? (
          <div className="container-prose mt-8 max-w-5xl">
            <div className="relative aspect-[21/9] w-full overflow-hidden rounded-2xl shadow-card">
              <Image
                src={post.coverImage}
                alt={post.title[localeKey]}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 1024px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </div>
        ) : null}

        {/* Article header */}
        <header className="container-prose mt-10 max-w-3xl border-b border-border pb-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="rounded-full bg-accent-soft px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary"
            >
              {catLabels[post.category] ?? post.category}
            </Badge>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              {formatDate(post.date, localeCode)}
            </span>
          </div>
          <h1 className="display-2 mt-4 text-balance">{post.title[localeKey]}</h1>
          <p className="lead mt-4 max-w-2xl text-balance">
            {post.excerpt[localeKey]}
          </p>
        </header>

        {/* MDX content */}
        <div className="container-prose mt-12 max-w-3xl">
          <Content />
        </div>
      </article>
    </>
  );
}

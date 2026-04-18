import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { routing } from "@/i18n/routing";
import { listPropertySlugs } from "@/lib/queries/properties";
import { listPosts } from "@/content/blog/posts";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/properties", changeFrequency: "daily", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.6 },
  { path: "/legal/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/cookies", changeFrequency: "yearly", priority: 0.3 },
];

function buildLanguages(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const locale of routing.locales) {
    out[locale] = `${publicEnv.NEXT_PUBLIC_SITE_URL}/${locale}${path}`;
  }
  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/${locale}${route.path}`,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages: buildLanguages(route.path) },
      });
    }
  }

  let slugs: string[] = [];
  try {
    slugs = await listPropertySlugs();
  } catch (error) {
    console.warn("[sitemap] failed to load property slugs", error);
  }

  for (const slug of slugs) {
    const path = `/properties/${slug}`;
    for (const locale of routing.locales) {
      entries.push({
        url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: { languages: buildLanguages(path) },
      });
    }
  }

  for (const post of listPosts()) {
    const path = `/blog/${post.slug}`;
    const lastModified = new Date(post.date);
    for (const locale of routing.locales) {
      entries.push({
        url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/${locale}${path}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: { languages: buildLanguages(path) },
      });
    }
  }

  return entries;
}

import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { listPropertySlugs } from "@/lib/queries/properties";
import { listPosts } from "@/content/blog/posts";
import { SITE_ORIGIN } from "@/lib/urls";

type Frequency = MetadataRoute.Sitemap[number]["changeFrequency"];

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: Frequency;
  priority: number;
}> = [
  // Marketing (B2B / property owners)
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.6 },
  // Booking (B2C / guests)
  { path: "/properties", changeFrequency: "daily", priority: 0.9 },
  // Legal
  { path: "/legal/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/cookies", changeFrequency: "yearly", priority: 0.3 },
];

function buildLanguages(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const locale of routing.locales) {
    out[locale] = `${SITE_ORIGIN}/${locale}${path}`;
  }
  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_ORIGIN}/${locale}${route.path}`,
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
        url: `${SITE_ORIGIN}/${locale}${path}`,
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
        url: `${SITE_ORIGIN}/${locale}${path}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: { languages: buildLanguages(path) },
      });
    }
  }

  return entries;
}

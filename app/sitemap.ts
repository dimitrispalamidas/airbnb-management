import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { routing } from "@/i18n/routing";
import { listPropertySlugs } from "@/lib/queries/properties";
import { listPosts } from "@/content/blog/posts";
import {
  BOOKING_ORIGIN,
  MARKETING_ORIGIN,
  surfaceForHost,
} from "@/lib/urls";

type Frequency = MetadataRoute.Sitemap[number]["changeFrequency"];

const MARKETING_ROUTES: Array<{
  path: string;
  changeFrequency: Frequency;
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.6 },
];

const BOOKING_ROUTES: Array<{
  path: string;
  changeFrequency: Frequency;
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/properties", changeFrequency: "daily", priority: 0.9 },
];

// Legal pages live on both surfaces (host-aware layout).
const LEGAL_ROUTES: Array<{
  path: string;
  changeFrequency: Frequency;
  priority: number;
}> = [
  { path: "/legal/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/cookies", changeFrequency: "yearly", priority: 0.3 },
];

function buildLanguages(origin: string, path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const locale of routing.locales) {
    out[locale] = `${origin}/${locale}${path}`;
  }
  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reqHeaders = await headers();
  const surface = surfaceForHost(reqHeaders.get("host"));
  const origin = surface === "booking" ? BOOKING_ORIGIN : MARKETING_ORIGIN;
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const staticRoutes =
    surface === "booking"
      ? [...BOOKING_ROUTES, ...LEGAL_ROUTES]
      : [...MARKETING_ROUTES, ...LEGAL_ROUTES];

  for (const route of staticRoutes) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${origin}/${locale}${route.path}`,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages: buildLanguages(origin, route.path) },
      });
    }
  }

  if (surface === "booking") {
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
          url: `${origin}/${locale}${path}`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.7,
          alternates: { languages: buildLanguages(origin, path) },
        });
      }
    }
  } else {
    for (const post of listPosts()) {
      const path = `/blog/${post.slug}`;
      const lastModified = new Date(post.date);
      for (const locale of routing.locales) {
        entries.push({
          url: `${origin}/${locale}${path}`,
          lastModified,
          changeFrequency: "monthly",
          priority: 0.5,
          alternates: { languages: buildLanguages(origin, path) },
        });
      }
    }
  }

  return entries;
}

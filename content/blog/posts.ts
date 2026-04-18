import type { ComponentType } from "react";
import type { Locale } from "@/lib/supabase/types";

type LocalizedString = Record<Locale, string>;

type MdxModule = { default: ComponentType };

export type BlogPost = {
  slug: string;
  date: string;
  title: LocalizedString;
  excerpt: LocalizedString;
  load: Record<Locale, () => Promise<MdxModule>>;
};

export const POSTS: BlogPost[] = [
  {
    slug: "welcome",
    date: "2026-04-18",
    title: {
      el: "Καλώς ήρθατε στο journal της Aegean Stays",
      en: "Welcome to the Aegean Stays journal",
    },
    excerpt: {
      el: "Γιατί ξεκινήσαμε ένα blog για την βραχυχρόνια μίσθωση και τι θα βρείτε εδώ.",
      en: "Why we started a journal about short-term rentals — and what you'll find here.",
    },
    load: {
      en: () =>
        import("./welcome.en.mdx") as unknown as Promise<MdxModule>,
      el: () =>
        import("./welcome.el.mdx") as unknown as Promise<MdxModule>,
    },
  },
];

export function listPosts(): BlogPost[] {
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): BlogPost | null {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

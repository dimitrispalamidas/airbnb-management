import type { ComponentType } from "react";
import type { Locale } from "@/lib/supabase/types";

type LocalizedString = Record<Locale, string>;

type MdxModule = { default: ComponentType };

export type BlogPost = {
  slug: string;
  date: string;
  title: LocalizedString;
  excerpt: LocalizedString;
  category: string;
  coverImage: string;
  load: Record<Locale, () => Promise<MdxModule>>;
};

export const POSTS: BlogPost[] = [
  {
    slug: "welcome",
    date: "2026-04-18",
    category: "news",
    coverImage: "/hero-image.jpg",
    title: {
      el: "Καλώς ήρθατε στο journal της Messinian Stays",
      en: "Welcome to the Messinian Stays journal",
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
  {
    slug: "messinia-market-2025",
    date: "2026-04-15",
    category: "market",
    coverImage:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    title: {
      el: "Αγορά βραχυχρόνιας μίσθωσης στη Μεσσηνία: τι δείχνουν τα νούμερα",
      en: "Short-term rental market in Messinia: what the numbers say",
    },
    excerpt: {
      el: "Πληρότητα, ADR, dynamic pricing και πότε αξίζει να αναθέσεις σε property manager — βάσει πραγματικών δεδομένων από την περιοχή.",
      en: "Occupancy, ADR, dynamic pricing and when to outsource — based on real data from the region.",
    },
    load: {
      en: () =>
        import("./messinia-market-2025.en.mdx") as unknown as Promise<MdxModule>,
      el: () =>
        import("./messinia-market-2025.el.mdx") as unknown as Promise<MdxModule>,
    },
  },
  {
    slug: "aade-guide",
    date: "2026-04-10",
    category: "legal",
    coverImage:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80",
    title: {
      el: "ΑΜΑ & ΑΑΔΕ 2024: ο πλήρης οδηγός για βραχυχρόνια μίσθωση",
      en: "AMA & AADE 2024: the complete short-term rental compliance guide",
    },
    excerpt: {
      el: "Τι αλλάζει με τον Ν. 5073/2023, πώς αποκτάς ΑΜΑ βήμα-βήμα και ποια είναι τα πρόστιμα για παράλειψη.",
      en: "What changes with Law 5073/2023, how to get your AMA step by step, and what the fines are for non-compliance.",
    },
    load: {
      en: () =>
        import("./aade-guide.en.mdx") as unknown as Promise<MdxModule>,
      el: () =>
        import("./aade-guide.el.mdx") as unknown as Promise<MdxModule>,
    },
  },
];

export function listPosts(): BlogPost[] {
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): BlogPost | null {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

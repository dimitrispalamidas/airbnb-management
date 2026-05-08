"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/utils";
import type { Locale } from "@/lib/supabase/types";

export type BlogCardData = {
  slug: string;
  date: string;
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  category: string;
  coverImage: string;
};

interface BlogGridProps {
  posts: BlogCardData[];
  locale: Locale;
  localeCode: string;
  readMore: string;
  catAll: string;
  catLabels: Record<string, string>;
}

export function BlogGrid({
  posts,
  locale,
  localeCode,
  readMore,
  catAll,
  catLabels,
}: BlogGridProps) {
  const [activeTab, setActiveTab] = useState("all");

  const filtered =
    activeTab === "all" ? posts : posts.filter((p) => p.category === activeTab);

  const categories = Array.from(new Set(posts.map((p) => p.category)));

  return (
    <div className="flex flex-col gap-8">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-10 gap-1 rounded-full bg-muted/60 px-1">
          <TabsTrigger
            value="all"
            className="rounded-full px-4 text-xs font-medium uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm"
          >
            {catAll}
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="rounded-full px-4 text-xs font-medium uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              {catLabels[cat] ?? cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="group block h-full">
              <Card className="flex h-full flex-col overflow-hidden p-0 shadow-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-card">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.title[locale]}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary"
                    >
                      {catLabels[post.category] ?? post.category}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(post.date, localeCode)}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-semibold leading-snug tracking-tight transition-colors duration-200 group-hover:text-primary">
                    {post.title[locale]}
                  </h3>
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt[locale]}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-primary">
                    {readMore}
                    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

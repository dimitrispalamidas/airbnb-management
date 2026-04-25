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
        <TabsList>
          <TabsTrigger value="all">{catAll}</TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {catLabels[cat] ?? cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="group block h-full">
              <Card className="flex h-full flex-col overflow-hidden p-0 transition-shadow group-hover:shadow-lg">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.title[locale]}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {catLabels[post.category] ?? post.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(post.date, localeCode)}
                    </span>
                  </div>
                  <h3 className="font-semibold leading-snug tracking-tight group-hover:text-primary">
                    {post.title[locale]}
                  </h3>
                  <p className="mt-auto text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt[locale]}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                    {readMore}
                    <ArrowRight className="h-3.5 w-3.5" />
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

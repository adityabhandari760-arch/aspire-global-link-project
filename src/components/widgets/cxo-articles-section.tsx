"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Blog } from "@/types";
import { ChevronRight, Calendar } from "lucide-react";
import { formatDateUTC } from "@/lib/utils";

interface CxoArticlesSectionProps {
  articles: Blog[];
  title?: string;
  link?: string;
}

export function CxoArticlesSection({
  articles,
  title = "CXO Articles",
  link = "/cxo-articles",
}: CxoArticlesSectionProps) {
  if (!articles || articles.length === 0) return null;

  const featured = articles[0];
  const secondary = articles.slice(1, 5);

  const fallbackImg =
    "https://images.unsplash.com/photo-1542435503-91dce9c4e9c8?q=80&w=600&auto=format&fit=crop";

  return (
    <section className="py-12 bg-background border-b border-border/50">
      <div className="container mx-auto px-4 max-w-[1400px]">
        {/* Section Header matching editorial badge + rule */}
        <div className="flex items-end justify-between border-b-2 border-foreground mb-8">
          <div className="flex items-center gap-3">
            <h2 className="bg-foreground text-background px-4 py-1.5 text-base md:text-lg font-bold font-serif tracking-tight">
              {title}
            </h2>
          </div>
          <Link
            href={link}
            className="text-sm font-medium text-primary flex items-center hover:underline pb-2"
          >
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {/* Top Featured Article (Large Image Left + Headline & Excerpt Right) */}
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-border/60"
        >
          <div className="lg:col-span-7 relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted border border-border/50 shadow-sm">
            <Image
              src={featured.coverImage || featured.postImage || fallbackImg}
              alt={featured.title}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 font-medium">
              <span className="bg-muted text-foreground font-semibold px-2.5 py-0.5 rounded-sm border border-border/60">
                {featured.category}
              </span>
              <span className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                {formatDateUTC(featured.date, "short")}
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-bold leading-snug text-foreground group-hover:text-primary transition-colors mb-3">
              {featured.title}
            </h3>

            <p className="text-sm md:text-base text-muted-foreground leading-relaxed line-clamp-4">
              {featured.excerpt}
            </p>
          </div>
        </Link>

        {/* Bottom 2x2 Grid of Secondary Articles */}
        {secondary.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7 pt-8">
            {secondary.map((item) => (
              <Link
                key={item.id}
                href={`/blog/${item.slug}`}
                className="group flex gap-4 sm:gap-5 items-start"
              >
                <div className="relative w-36 sm:w-44 aspect-[16/10] flex-shrink-0 overflow-hidden rounded-md bg-muted border border-border/50 shadow-sm">
                  <Image
                    src={item.coverImage || item.postImage || fallbackImg}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 144px, 176px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                  <h4 className="text-base sm:text-lg font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                    {item.excerpt}
                  </p>
                  <div className="flex items-center text-xs text-muted-foreground mt-2 font-medium">
                    <Calendar className="w-3 h-3 mr-1" />
                    {formatDateUTC(item.date, "short")}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

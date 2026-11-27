"use client";

import * as React from "react";
import type { Blog } from "@/types";
import { MagazineSlider } from "@/components/widgets/magazine-slider";
import { LatestNewsSlider } from "@/components/widgets/latest-news-slider";
import { LogoMarqueeSection } from "@/components/widgets/logo-marquee-section";
import { CxoArticlesSection } from "@/components/widgets/cxo-articles-section";

interface HomeSectionsProps {
  initialMagazines: Blog[];
  initialNews: Blog[];
  initialBlogs: Blog[];
  initialCxoArticles: Blog[];
}

export function HomeSections({
  initialMagazines,
  initialNews,
  initialBlogs,
  initialCxoArticles,
}: HomeSectionsProps) {
  const [magazines, setMagazines] = React.useState<Blog[]>(initialMagazines);
  const [latestNews, setLatestNews] = React.useState<Blog[]>(initialNews);
  const [latestBlogs, setLatestBlogs] = React.useState<Blog[]>(initialBlogs);
  const [cxoArticles, setCxoArticles] = React.useState<Blog[]>(initialCxoArticles);

  React.useEffect(() => {
    let active = true;

    const fetchHomeData = async () => {
      try {
        const [magRes, newsRes, blogRes, cxoRes] = await Promise.all([
          fetch("/api/blogs?type=magazine", { cache: "no-store" }),
          fetch("/api/blogs?type=news", { cache: "no-store" }),
          fetch("/api/blogs?type=blog", { cache: "no-store" }),
          fetch("/api/blogs?type=cxo-articles", { cache: "no-store" }),
        ]);

        if (!active) return;

        let loadedNews: Blog[] = [];
        let loadedBlogs: Blog[] = [];

        if (magRes.ok) {
          const magData: Blog[] = await magRes.json();
          setMagazines(magData.slice(0, 10));
        }
        if (newsRes.ok) {
          loadedNews = await newsRes.json();
          setLatestNews(loadedNews.slice(0, 10));
        }
        if (blogRes.ok) {
          loadedBlogs = await blogRes.json();
          setLatestBlogs(loadedBlogs.slice(0, 10));
        }
        if (cxoRes.ok) {
          const cxoData: Blog[] = await cxoRes.json();
          if (cxoData.length > 0) {
            setCxoArticles(cxoData.slice(0, 5));
          } else {
            const fallbackLeadership = [...loadedBlogs, ...loadedNews]
              .sort((a, b) => {
                const aLeader = a.category.toLowerCase() === "business leaders" ? 1 : 0;
                const bLeader = b.category.toLowerCase() === "business leaders" ? 1 : 0;
                if (aLeader !== bLeader) return bLeader - aLeader;
                return new Date(b.date).getTime() - new Date(a.date).getTime();
              })
              .slice(0, 5);
            if (fallbackLeadership.length > 0) {
              setCxoArticles(fallbackLeadership);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch home sections:", error);
      }
    };

    fetchHomeData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full flex flex-col min-h-screen bg-background">
      {/* 1. Magazine Cover Slider (Top Section) */}
      <MagazineSlider magazines={magazines} />

      {/* 2. Top 10 Latest News */}
      <LatestNewsSlider news={latestNews} title="Latest News" link="/news" />

      {/* 3. Top 10 Latest Blogs */}
      <LatestNewsSlider news={latestBlogs} title="Latest Blogs" link="/blog" />

      {/* 4. Trusted Exhibition of Global Business */}
      <LogoMarqueeSection />

      {/* 5. CXO Articles (1 Featured + 2x2 Grid) */}
      <CxoArticlesSection articles={cxoArticles} title="CXO Articles" link="/cxo-articles" />
    </div>
  );
}

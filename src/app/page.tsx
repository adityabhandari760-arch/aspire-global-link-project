import { blogs } from "@/lib/data";
import { HomeSections } from "@/components/widgets/home-sections";

export const dynamic = "force-dynamic";

export default async function Home() {
  const sortedBlogs = [...blogs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Magazines
  const magazines = sortedBlogs.filter((b) => b.type === "magazine").slice(0, 10);

  // Top 10 Latest News
  const latestNews = sortedBlogs.filter((b) => b.type === "news").slice(0, 10);

  // Top 10 Latest Blogs
  const latestBlogs = sortedBlogs
    .filter((b) => b.type === "blog" || !b.type)
    .slice(0, 10);

  // Top 5 CXO Articles (fallback to Business Leaders / recent articles if no cxo-articles posts exist yet)
  const dedicatedCxo = sortedBlogs.filter((b) => b.type === "cxo-articles");
  const initialCxoArticles =
    dedicatedCxo.length > 0
      ? dedicatedCxo.slice(0, 5)
      : sortedBlogs
          .filter((b) => b.type !== "magazine")
          .sort((a, b) => {
            const aLeader = a.category.toLowerCase() === "business leaders" ? 1 : 0;
            const bLeader = b.category.toLowerCase() === "business leaders" ? 1 : 0;
            if (aLeader !== bLeader) return bLeader - aLeader;
            return new Date(b.date).getTime() - new Date(a.date).getTime();
          })
          .slice(0, 5);

  return (
    <HomeSections
      initialMagazines={magazines}
      initialNews={latestNews}
      initialBlogs={latestBlogs}
      initialCxoArticles={initialCxoArticles}
    />
  );
}

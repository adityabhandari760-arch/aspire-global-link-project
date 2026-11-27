import { Suspense } from "react";
import { blogs, categories } from "@/lib/data";
import { BlogList } from "@/components/blog/blog-list";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CXO Articles | Aspire Globallink",
  description: "Executive insights, leadership talks, and perspectives from global CXOs and business leaders.",
};

export default async function CxoArticlesPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const category = typeof searchParams.category === "string" ? searchParams.category : undefined;
  const search = typeof searchParams.search === "string" ? searchParams.search : undefined;

  let initialArticles = [...blogs]
    .filter((b) => b.type === "cxo-articles")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (category && category !== "all") {
    initialArticles = initialArticles.filter(
      (b) => b.category.toLowerCase() === category.toLowerCase()
    );
  }
  if (search) {
    const searchLower = search.toLowerCase();
    initialArticles = initialArticles.filter(
      (article) =>
        article.title.toLowerCase().includes(searchLower) ||
        article.excerpt.toLowerCase().includes(searchLower) ||
        article.tags.some((tag) => tag.toLowerCase().includes(searchLower))
    );
  }

  return (
    <div className="bg-muted/30 pb-20">
      <div className="bg-background border-b pt-12 pb-16 px-4 mb-8">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">
            CXO <span className="text-primary">Articles</span>
          </h1>
          <p className="text-lg text-muted-foreground md:px-20">
            Executive insights, leadership talks, and stories from visionary business leaders around the world.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-12 text-center text-muted-foreground">Loading CXO Articles...</div>}>
          <BlogList initialBlogs={initialArticles} categories={categories} type="cxo-articles" />
        </Suspense>
      </div>
    </div>
  );
}

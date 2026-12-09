import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/context/bookmarks";
import { getData } from "@/lib/api";
import { useSeo } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/news/ArticleCard";
import { EmptyState, PageLoader } from "@/components/common/States";
import type { Article, PageResponse } from "@/types";

export default function Bookmarks() {
  const { ids, items, toggle } = useBookmarks();
  const [articles, setArticles] = useState<Article[]>(items);
  const [loading, setLoading] = useState(false);

  useSeo({ title: "सेव की गई खबरें", description: "आपकी सेव की गई खबरें — हरदा लाइव।" });

  useEffect(() => {
    if (items.length) {
      setArticles(items);
      return;
    }
    if (!ids.length) {
      setArticles([]);
      return;
    }
    setLoading(true);
    getData<PageResponse<Article>>("/public/articles", { ids: ids.join(","), size: 50 })
      .then((data) => setArticles(data.content))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [ids, items]);

  return (
    <div className="container-page py-8">
      <div className="border-b border-border pb-4">
        <h1 className="flex items-center gap-2 font-serif text-3xl font-extrabold">
          <Bookmark className="h-7 w-7 text-primary" /> सेव की गई खबरें
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          बाद में पढ़ने के लिए सेव की गई खबरें। लॉगिन करने पर ये आपके खाते में सुरक्षित रहती हैं।
        </p>
      </div>

      {loading ? (
        <PageLoader />
      ) : articles.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Bookmark}
            title="अभी कोई खबर सेव नहीं की"
            description="किसी भी खबर पर बुकमार्क आइकन दबाकर उसे यहाँ सेव करें।"
            action={<Button asChild><Link to="/news">खबरें पढ़ें</Link></Button>}
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <div key={article.id} className="relative">
              <ArticleCard article={article} />
              <button
                onClick={() => toggle(article.id)}
                className="absolute right-2 top-2 rounded-full bg-background/90 px-2 py-1 text-[11px] font-semibold text-primary shadow"
              >
                हटाएँ
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

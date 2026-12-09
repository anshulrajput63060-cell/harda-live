import { Link } from "react-router-dom";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { PageLoader } from "@/components/common/States";
import type { Article, Category, PageResponse } from "@/types";

const STATIC_LINKS = [
  { to: "/", label: "होम" },
  { to: "/news", label: "हरदा न्यूज़" },
  { to: "/activities", label: "हरदा गतिविधियाँ" },
  { to: "/sports", label: "हरदा स्पोर्ट्स" },
  { to: "/doctors", label: "हरदा डॉक्टर" },
  { to: "/about", label: "हमारे बारे में" },
  { to: "/contact", label: "संपर्क करें" },
  { to: "/submit-news", label: "अपनी खबर भेजें" },
  { to: "/advertise", label: "विज्ञापन दें" },
  { to: "/faq", label: "सामान्य प्रश्न" },
  { to: "/privacy", label: "प्राइवेसी पॉलिसी" },
  { to: "/terms", label: "नियम एवं शर्तें" },
  { to: "/disclaimer", label: "डिस्क्लेमर" },
  { to: "/dmca", label: "DMCA / कॉपीराइट" },
  { to: "/bookmarks", label: "सेव की गई खबरें" },
];

export default function SitemapPage() {
  const categories = useApi<Category[]>(() => getData<Category[]>("/public/categories"), []);
  const articles = useApi<PageResponse<Article>>(
    () => getData<PageResponse<Article>>("/public/articles", { size: 50, sort: "latest" }),
    [],
  );

  useSeo({ title: "साइटमैप", description: "हरदा लाइव के सभी पृष्ठ, श्रेणियाँ और ताज़ा खबरें।" });

  return (
    <div className="container-page py-10">
      <h1 className="font-serif text-3xl font-extrabold">साइटमैप</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        सभी पृष्ठों की सूची। खोज इंजन के लिए <a className="text-primary hover:underline" href="/api/public/sitemap.xml">XML साइटमैप</a> भी उपलब्ध है।
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <section>
          <h2 className="font-serif text-lg font-bold">मुख्य पृष्ठ</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {STATIC_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-muted-foreground hover:text-primary">{link.label}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-lg font-bold">श्रेणियाँ</h2>
          {categories.loading ? <PageLoader /> : (
            <ul className="mt-3 space-y-2 text-sm">
              {(categories.data || []).map((category) => (
                <li key={category.id}>
                  <Link to={`/category/${category.slug}`} className="text-muted-foreground hover:text-primary">
                    {category.name} <span className="text-xs">({category.articleCount ?? 0})</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-serif text-lg font-bold">ताज़ा खबरें</h2>
          {articles.loading ? <PageLoader /> : (
            <ul className="mt-3 space-y-2 text-sm">
              {(articles.data?.content || []).map((article) => (
                <li key={article.id}>
                  <Link to={`/news/${article.slug}`} className="text-muted-foreground hover:text-primary">
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

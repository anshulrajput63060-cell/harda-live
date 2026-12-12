import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { useTr } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CardSkeleton, EmptyState, ErrorState, PageLoader } from "@/components/common/States";
import { Pagination } from "@/components/common/Pagination";
import { ArticleCard } from "@/components/news/ArticleCard";
import { AdSlot } from "@/components/home/HomeSections";
import type { Article, Category, PageResponse } from "@/types";

const SORTS = [
  { value: "latest", label: "नई पहले" },
  { value: "oldest", label: "पुरानी पहले" },
  { value: "popular", label: "सबसे ज़्यादा पढ़ी गई" },
];

export default function NewsList() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 0);
  const sort = params.get("sort") || "latest";
  const query = params.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);

  const categories = useApi<Category[]>(() => getData<Category[]>("/public/categories"), []);
  const currentCategory = categories.data?.find((category) => category.slug === slug);

  const { data, loading, error, reload } = useApi<PageResponse<Article>>(
    () =>
      getData<PageResponse<Article>>("/public/articles", {
        page,
        size: 9,
        sort,
        category: slug,
        q: query || undefined,
      }),
    [page, sort, slug, query],
  );

  useSeo({
    title: currentCategory ? `${currentCategory.name} — हरदा की खबरें` : "हरदा न्यूज़ — सभी खबरें",
    description: currentCategory?.description || "हरदा जिले की ताज़ा स्थानीय खबरें, राजनीति, शिक्षा, क्राइम, कृषि और सरकारी अपडेट।",
  });

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  const tr = useTr();

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-primary">
            {tr("हरदा न्यूज़")}
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-extrabold sm:text-[2.6rem]">
            {currentCategory
              ? currentCategory.name
              : query
                ? `${tr("खोज")}: “${query}”`
                : tr("सभी खबरें")}
          </h1>
          <p className="mt-2 max-w-2xl text-[15.5px] text-muted-foreground">
            {currentCategory?.description ||
              tr("हरदा और आसपास के क्षेत्रों से सत्यापित, ताज़ा और भरोसेमंद खबरें।")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
            <SlidersHorizontal className="h-3.5 w-3.5" /> {tr("क्रम:")}
          </span>
          <Select
            value={sort}
            onChange={(event) => updateParam("sort", event.target.value)}
            className="h-10 w-48"
            aria-label={tr("क्रम चुनें")}
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {tr(option.label)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <form
        className="mt-5 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          updateParam("q", searchInput.trim() || null);
        }}
      >
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder={tr("इस श्रेणी में खोजें…")}
          className="h-11 w-full max-w-xl rounded-md border border-input bg-background px-3.5 text-[15.5px]"
          aria-label={tr("खबर खोजें")}
        />
        <Button type="submit" variant="outline">
          {tr("खोजें")}
        </Button>
        {query ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearchInput("");
              updateParam("q", null);
            }}
          >
            {tr("हटाएँ")}
          </Button>
        ) : null}
      </form>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        <Link to="/news">
          <Badge variant={!slug ? "default" : "outline"} className="cursor-pointer rounded-sm px-3.5 py-2 text-[13px]">
            {tr("सभी")}
          </Badge>
        </Link>
        {(categories.data || []).map((category) => (
          <Link key={category.id} to={`/category/${category.slug}`}>
            <Badge
              variant={slug === category.slug ? "default" : "outline"}
              className="cursor-pointer whitespace-nowrap rounded-sm px-3.5 py-2 text-[13px]"
            >
              {category.name}
            </Badge>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-9">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data || data.content.length === 0 ? (
            <EmptyState
              title={tr("इस श्रेणी में कोई खबर नहीं मिली")}
              description={tr("फ़िल्टर बदलें या बाद में दोबारा देखें।")}
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/news">{tr("सभी खबरें देखें")}</Link>
                </Button>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-[13px] text-muted-foreground">
                {tr("कुल")} {data.totalElements} {tr("खबरें")} · {tr("पेज")} {data.page + 1} /{" "}
                {Math.max(1, data.totalPages)}
              </p>
              <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                {data.content.map((article, index) => (
                  <ArticleCard key={article.id} article={article} priority={index < 2} />
                ))}
              </div>
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onChange={(next) => updateParam("page", String(next))}
                className="mt-10"
              />
            </>
          )}
        </div>
        <aside className="lg:col-span-3">
          <div className="sticky top-4 space-y-4">
            <div className="surface p-4">
              <h2 className="font-serif text-[17px] font-bold">{tr("लोकप्रिय श्रेणियाँ")}</h2>
              <ul className="mt-3 space-y-2">
                {(categories.data || []).slice(0, 9).map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`/category/${category.slug}`}
                      className="flex items-center justify-between text-[15px] hover:text-primary"
                    >
                      <span>{category.name}</span>
                      <span className="text-[12.5px] text-muted-foreground">{category.articleCount ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <AdSlot />
            <div className="rounded-lg border border-border bg-primary-soft p-4">
              <h2 className="font-serif text-[17px] font-bold">{tr("खबर भेजें")}</h2>
              <p className="mt-1 text-[13.5px] text-muted-foreground">
                {tr("आपके इलाके की खबर हम तक पहुँचाएँ। सत्यापन के बाद प्रकाशित होगी।")}
              </p>
              <Button size="sm" className="mt-3 w-full" asChild>
                <Link to="/submit-news">{tr("खबर भेजें")}</Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

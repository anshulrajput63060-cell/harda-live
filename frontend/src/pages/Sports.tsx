import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Trophy } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { ArticleCard } from "@/components/news/ArticleCard";
import { EmptyState, ErrorState, PageLoader, SectionHeading } from "@/components/common/States";
import { AdSlot, Sidebar } from "@/components/home/HomeSections";
import { formatEventRange, formatNumber } from "@/lib/format";
import type { Article, EventItem, PageResponse } from "@/types";

export default function Sports() {
  const articles = useApi<PageResponse<Article>>(
    () => getData<PageResponse<Article>>("/public/articles", { category: "sports", size: 12 }),
    [],
  );
  const events = useApi<PageResponse<EventItem>>(
    () => getData<PageResponse<EventItem>>("/public/events", { type: "SPORTS", status: "upcoming", size: 6 }),
    [],
  );

  useSeo({
    title: "हरदा स्पोर्ट्स — क्रिकेट, फुटबॉल और स्थानीय टूर्नामेंट",
    description: "हरदा के खेल समाचार, क्रिकेट और फुटबॉल अपडेट, स्कूल-कॉलेज खेल, टूर्नामेंट शेड्यूल और परिणाम।",
  });

  const list = articles.data?.content || [];
  const [lead, ...rest] = list;

  return (
    <div>
      <section className="border-b border-border bg-foreground text-background">
        <div className="container-page flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Harda Sports</p>
            <h1 className="mt-1 font-serif text-3xl font-extrabold sm:text-4xl">खेल जगत</h1>
            <p className="mt-2 max-w-2xl text-sm text-background/60">
              क्रिकेट, फुटबॉल, स्कूल-कॉलेज खेल, स्थानीय टूर्नामेंट और खिलाड़ियों की कहानियाँ।
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-background/15 px-4 py-3">
            <Trophy className="h-8 w-8 text-amber-400" />
            <div>
              <p className="font-serif text-lg font-bold">{formatNumber(list.length ? list.length * 12 : 0)}+</p>
              <p className="text-[11px] uppercase tracking-wide text-background/50">स्थानीय मुकाबले कवर</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        {articles.loading ? (
          <PageLoader />
        ) : articles.error ? (
          <ErrorState message={articles.error} onRetry={articles.reload} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="अभी कोई खेल खबर नहीं"
            description="खेल श्रेणी में खबरें प्रकाशित होते ही यहाँ दिखेंगी।"
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {lead ? <ArticleCard article={lead} variant="hero" priority /> : null}
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {rest.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
              <div className="mt-8 text-center">
                <Link to="/category/sports" className="text-sm font-semibold text-primary hover:underline">
                  सभी खेल खबरें देखें →
                </Link>
              </div>
            </div>
            <aside className="space-y-6 lg:col-span-4">
              <div>
                <SectionHeading title="मैच शेड्यूल" action={<CalendarDays className="h-5 w-5 text-primary" />} />
                <div className="mt-4 space-y-3">
                  {(events.data?.content || []).map((event) => (
                    <Link
                      key={event.id}
                      to={`/activities/${event.slug}`}
                      className="surface block p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary" className="rounded-sm">खेल</Badge>
                        <span className="text-[11px] text-muted-foreground">{formatEventRange(event.startAt, event.endAt)}</span>
                      </div>
                      <p className="mt-2 font-serif text-sm font-bold leading-snug">{event.title}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {event.venue || event.location}
                      </p>
                    </Link>
                  ))}
                  {!events.loading && (events.data?.content || []).length === 0 ? (
                    <p className="rounded-md border border-dashed border-border p-4 text-xs text-muted-foreground">
                      कोई आगामी खेल कार्यक्रम नहीं है।
                    </p>
                  ) : null}
                </div>
              </div>
              <AdSlot />
              <Sidebar trending={rest.slice(0, 5)} popular={list.slice(0, 5)} />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

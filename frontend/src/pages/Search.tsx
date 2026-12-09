import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, Search as SearchIcon, Stethoscope } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArticleCard } from "@/components/news/ArticleCard";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/States";
import { formatEventRange } from "@/lib/format";
import type { Article, Doctor, EventItem } from "@/types";

interface SearchResults {
  articles: Article[];
  events: EventItem[];
  doctors: Doctor[];
  total: number;
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [input, setInput] = useState(query);

  useEffect(() => {
    setInput(query);
  }, [query]);

  const { data, loading, error, reload } = useApi<SearchResults>(
    () =>
      query
        ? getData<SearchResults>("/public/search", { q: query })
        : Promise.resolve({ articles: [], events: [], doctors: [], total: 0 }),
    [query],
  );

  useSeo({ title: query ? `खोज: ${query}` : "खोजें", description: "हरदा लाइव पर खबरें, कार्यक्रम और डॉक्टर खोजें।" });

  return (
    <div className="container-page py-8">
      <h1 className="font-serif text-3xl font-extrabold">खोजें</h1>
      <form
        className="mt-4 flex max-w-2xl gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setParams(input.trim() ? { q: input.trim() } : {}, { replace: true });
        }}
      >
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="खबर, कार्यक्रम या डॉक्टर खोजें…"
            className="pl-9"
            aria-label="खोज शब्द"
          />
        </div>
        <Button type="submit">खोजें</Button>
      </form>

      {!query ? (
        <div className="mt-8">
          <EmptyState
            icon={SearchIcon}
            title="क्या खोजना है?"
            description="खबरों, कार्यक्रमों और डॉक्टरों के नाम या विषय टाइप करें।"
          />
        </div>
      ) : loading ? (
        <PageLoader label="खोज रहे हैं…" />
      ) : error ? (
        <div className="mt-6"><ErrorState message={error} onRetry={reload} /></div>
      ) : !data || data.total === 0 ? (
        <div className="mt-8">
          <EmptyState title={`“${query}” के लिए कुछ नहीं मिला`} description="दूसरे शब्दों से खोजें या वर्तनी जाँचें।" />
        </div>
      ) : (
        <div className="mt-6">
          <p className="mb-4 text-sm text-muted-foreground">“{query}” के लिए {data.total} परिणाम</p>
          <Tabs defaultValue="articles">
            <TabsList>
              <TabsTrigger value="articles">खबरें ({data.articles.length})</TabsTrigger>
              <TabsTrigger value="events">कार्यक्रम ({data.events.length})</TabsTrigger>
              <TabsTrigger value="doctors">डॉक्टर ({data.doctors.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="articles">
              {data.articles.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data.articles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              ) : <EmptyState title="कोई खबर नहीं मिली" />}
            </TabsContent>

            <TabsContent value="events">
              {data.events.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.events.map((event) => (
                    <Link key={event.id} to={`/activities/${event.slug}`} className="surface p-4 hover:border-primary/40">
                      <Badge variant="secondary" className="rounded-sm">कार्यक्रम</Badge>
                      <p className="mt-2 font-serif text-lg font-bold">{event.title}</p>
                      <p className="mt-1 clamp-2 text-sm text-muted-foreground">{event.description}</p>
                      <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5 text-primary" />
                        {formatEventRange(event.startAt, event.endAt)} · {event.venue || event.location}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : <EmptyState icon={CalendarDays} title="कोई कार्यक्रम नहीं मिला" />}
            </TabsContent>

            <TabsContent value="doctors">
              {data.doctors.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.doctors.map((doctor) => (
                    <Link key={doctor.id} to={`/doctors/${doctor.slug}`} className="surface p-4 hover:border-primary/40">
                      <Badge variant="accent" className="rounded-sm">{doctor.specialisation?.name}</Badge>
                      <p className="mt-2 font-serif text-lg font-bold">{doctor.name}</p>
                      <p className="text-sm text-muted-foreground">{doctor.clinic?.name} · {doctor.clinic?.area}</p>
                    </Link>
                  ))}
                </div>
              ) : <EmptyState icon={Stethoscope} title="कोई डॉक्टर नहीं मिला" />}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}

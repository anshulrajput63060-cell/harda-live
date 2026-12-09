import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SmartImage } from "@/components/common/SmartImage";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { Pagination } from "@/components/common/Pagination";
import { formatEventRange, formatTime } from "@/lib/format";
import type { EventItem, EventType, PageResponse } from "@/types";

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  FESTIVAL: "त्योहार",
  CULTURAL: "सांस्कृतिक",
  COMMUNITY: "सामुदायिक",
  SCHOOL: "स्कूल",
  COLLEGE: "कॉलेज",
  MEETING: "जन बैठक",
  SPORTS: "खेल",
};

const TYPES: EventType[] = ["FESTIVAL", "CULTURAL", "COMMUNITY", "SCHOOL", "COLLEGE", "MEETING", "SPORTS"];

export default function Activities() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 0);
  const status = params.get("status") || "upcoming";
  const type = params.get("type") || "";
  const query = params.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);

  const { data, loading, error, reload } = useApi<PageResponse<EventItem>>(
    () =>
      getData<PageResponse<EventItem>>("/public/events", {
        page,
        size: 9,
        status,
        type: type || undefined,
        q: query || undefined,
      }),
    [page, status, type, query],
  );

  useSeo({
    title: "हरदा गतिविधियाँ — आगामी कार्यक्रम और उत्सव",
    description: "हरदा जिले के आगामी कार्यक्रम, त्योहार, सांस्कृतिक कार्यक्रम, स्कूल-कॉलेज इवेंट्स और जन बैठकों की जानकारी।",
  });

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-b from-primary-soft/70 to-background">
        <div className="container-page py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Harda Activities</p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold sm:text-4xl">हरदा गतिविधियाँ</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            त्योहार, सांस्कृतिक कार्यक्रम, सामुदायिक आयोजन, स्कूल-कॉलेज इवेंट्स और जन बैठकें — एक ही जगह।
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex rounded-md border border-border bg-background p-1">
              {[
                { value: "upcoming", label: "आगामी" },
                { value: "past", label: "बीते कार्यक्रम" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => update("status", option.value)}
                  className={`rounded px-4 py-1.5 text-sm font-medium ${
                    status === option.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Select value={type} onChange={(event) => update("type", event.target.value || null)} className="sm:w-52" aria-label="कार्यक्रम प्रकार">
              <option value="">सभी प्रकार</option>
              {TYPES.map((item) => (
                <option key={item} value={item}>{EVENT_TYPE_LABELS[item]}</option>
              ))}
            </Select>
            <form
              className="flex flex-1 gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                update("q", searchInput.trim() || null);
              }}
            >
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="कार्यक्रम खोजें…"
                aria-label="कार्यक्रम खोजें"
              />
              <Button type="submit" variant="outline">खोजें</Button>
            </form>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        {loading ? (
          <CardSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="कोई कार्यक्रम नहीं मिला"
            description="फ़िल्टर बदलें या बाद में दोबारा देखें। नए कार्यक्रम जल्द अपडेट होंगे।"
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.content.map((event) => {
                const start = new Date(event.startAt);
                return (
                  <article key={event.id} className="group surface overflow-hidden">
                    <Link to={`/activities/${event.slug}`} className="relative block">
                      <SmartImage
                        src={event.imageUrl}
                        alt={event.title}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 overflow-hidden rounded-md bg-background text-center shadow">
                        <div className="bg-primary px-3 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                          {start.toLocaleString("hi-IN", { month: "short" })}
                        </div>
                        <div className="px-3 py-1 font-serif text-lg font-bold leading-none">{start.getDate()}</div>
                      </div>
                      <Badge className="absolute right-3 top-3 rounded-sm">
                        {EVENT_TYPE_LABELS[event.type] || event.type}
                      </Badge>
                    </Link>
                    <div className="p-4">
                      <h2 className="font-serif text-lg font-bold leading-snug group-hover:text-primary">
                        <Link to={`/activities/${event.slug}`}>{event.title}</Link>
                      </h2>
                      <p className="mt-2 clamp-2 text-sm text-muted-foreground">{event.description}</p>
                      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-primary" />
                          {formatEventRange(event.startAt, event.endAt)}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          {formatTime(event.startAt)} से
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          {event.venue || event.location}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(next) => update("page", String(next))}
              className="mt-10"
            />
          </>
        )}
      </div>
    </div>
  );
}

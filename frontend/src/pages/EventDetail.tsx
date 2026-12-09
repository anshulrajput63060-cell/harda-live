import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, MapPin, Share2 } from "lucide-react";
import { getData, SITE_URL } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/common/SmartImage";
import { ErrorState, PageLoader } from "@/components/common/States";
import { formatEventRange, formatTime } from "@/lib/format";
import { EVENT_TYPE_LABELS } from "@/pages/Activities";
import type { EventItem } from "@/types";
import { toast } from "sonner";

export default function EventDetail() {
  const { slug = "" } = useParams();
  const { data, loading, error, reload } = useApi<EventItem>(
    () => getData<EventItem>(`/public/events/${slug}`),
    [slug],
  );

  useSeo({
    title: data?.title || "कार्यक्रम",
    description: data?.description || "हरदा का स्थानीय कार्यक्रम",
    image: data?.imageUrl,
  });

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="container-page py-10">
        <ErrorState message={error || "कार्यक्रम नहीं मिला"} onRetry={reload} />
      </div>
    );
  }

  const share = async () => {
    const url = `${SITE_URL}/activities/${data.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: data.title, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("लिंक कॉपी हो गया");
  };

  return (
    <div className="container-page py-6">
      <Link to="/activities" className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> सभी कार्यक्रम
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <Badge className="rounded-sm">{EVENT_TYPE_LABELS[data.type] || data.type}</Badge>
          <h1 className="mt-3 font-serif text-3xl font-extrabold leading-tight sm:text-4xl">{data.title}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{data.description}</p>

          <SmartImage
            src={data.imageUrl}
            alt={data.title}
            ratio="aspect-[16/9]"
            priority
            className="mt-5 rounded-lg"
          />

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="surface p-4">
              <CalendarDays className="h-5 w-5 text-primary" />
              <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">तारीख</p>
              <p className="text-sm font-semibold">{formatEventRange(data.startAt, data.endAt)}</p>
            </div>
            <div className="surface p-4">
              <Clock className="h-5 w-5 text-primary" />
              <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">समय</p>
              <p className="text-sm font-semibold">{formatTime(data.startAt)}{data.endAt ? ` – ${formatTime(data.endAt)}` : ""}</p>
            </div>
            <div className="surface p-4">
              <MapPin className="h-5 w-5 text-primary" />
              <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">स्थान</p>
              <p className="text-sm font-semibold">{data.venue || data.location}</p>
            </div>
          </div>

          {data.content ? (
            <div className="article-body mt-6" dangerouslySetInnerHTML={{ __html: data.content }} />
          ) : null}

          {data.gallery?.length ? (
            <section className="mt-8">
              <h2 className="font-serif text-xl font-bold">कार्यक्रम की तस्वीरें</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {data.gallery.map((image) => (
                  <figure key={image.id}>
                    <SmartImage src={image.url} alt={image.caption || data.title} ratio="aspect-[4/3]" className="rounded-md" />
                    {image.caption ? <figcaption className="mt-1 text-xs text-muted-foreground">{image.caption}</figcaption> : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {data.videoUrl ? (
            <section className="mt-8">
              <h2 className="font-serif text-xl font-bold">वीडियो</h2>
              <div className="mt-3 aspect-video overflow-hidden rounded-lg bg-black">
                <iframe src={data.videoUrl} title={data.title} className="h-full w-full" allowFullScreen />
              </div>
            </section>
          ) : null}
        </article>

        <aside className="space-y-4 lg:col-span-4">
          <div className="surface p-5">
            <h2 className="font-serif text-lg font-bold">कार्यक्रम में शामिल हों</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              प्रवेश एवं अन्य जानकारी के लिए आयोजक से संपर्क करें।
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" /> {data.location}</p>
              <p className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 text-primary" /> {formatEventRange(data.startAt, data.endAt)}</p>
            </div>
            <Button className="mt-4 w-full" onClick={share}>
              <Share2 /> शेयर करें
            </Button>
          </div>

          <div className="surface overflow-hidden">
            <iframe
              title="कार्यक्रम स्थान"
              className="h-56 w-full border-0"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=77.02%2C22.28%2C77.16%2C22.38&layer=mapnik&marker=22.3317%2C77.0900`}
              loading="lazy"
            />
            <div className="p-4">
              <p className="text-xs text-muted-foreground">
                स्थान का नक्शा — हरदा, मध्य प्रदेश
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

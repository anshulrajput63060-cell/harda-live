import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  Eye,
  MapPin,
  Megaphone,
  Play,
  Search,
  Send,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmartImage } from "@/components/common/SmartImage";
import { SectionHeading } from "@/components/common/States";
import { ArticleCard } from "@/components/news/ArticleCard";
import { formatDate, formatEventRange, formatNumber, formatTime } from "@/lib/format";
import { useLang, useTr } from "@/lib/i18n";
import { apiMessage, postData } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Ad, Article, Category, Doctor, EventItem } from "@/types";

export function SearchStrip({ categories }: { categories: Category[] }) {
  const tr = useTr();
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = value.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  return (
    <section className="container-page mt-5">
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={tr("खबर, श्रेणी या शब्द खोजें…")}
            aria-label={tr("खबर खोजें")}
            className="h-12 rounded-none border-input bg-muted/40 pl-11 text-[16px]"
          />
        </div>
        <Button type="submit" className="h-12 px-6 text-[14px]">
          {tr("खोजें")}
        </Button>
      </form>
      {categories.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.slice(0, 8).map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className="border border-border px-3 py-1.5 text-[13.5px] font-medium transition-colors hover:border-brand hover:bg-brand/10"
            >
              {category.name}
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function HeroSection({ featured, latest = [] }: { featured: Article[]; latest?: Article[] }) {
  if (!featured.length) return null;
  const [lead, ...rest] = featured;
  const side = rest.slice(0, 5);
  const more = latest
    .filter((article) => article.id !== lead.id && !side.some((item) => item.id === article.id))
    .slice(0, 4);
  const { lang } = useLang();
  const tr = useTr();

  return (
    <section className="container-page pt-6">
      <div className="grid gap-7 lg:grid-cols-12 lg:gap-0">
        <div className="lg:col-span-8 lg:pr-7">
          <ArticleCard article={lead} variant="hero" priority />
          {more.length ? (
            <div className="mt-6 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-foreground">
                  {tr("और खबरें")}
                </h2>
                <Link
                  to="/news"
                  className="text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline"
                >
                  {tr("सभी →")}
                </Link>
              </div>
              <div className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {more.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="horizontal" />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-4 lg:border-l lg:border-border lg:pl-7">
          <div className="flex items-center justify-between border-b border-foreground/80 pb-2">
            <span className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-foreground">
              {tr("ताज़ा अपडेट")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
              Live
            </span>
          </div>
          <ol className="divide-y divide-border">
            {side.map((article, index) => (
              <li key={article.id} className="group py-3.5">
                <Link to={`/news/${article.slug}`} className="flex gap-3">
                  <span className="pt-0.5 font-latin text-[11.5px] font-bold tabular-nums text-muted-foreground/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <span className="kicker">{article.category?.name}</span>
                    <h3 className="mt-1.5 font-serif text-[16.5px] font-semibold leading-snug group-hover:text-primary">
                      {article.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] text-muted-foreground">
                      {formatDate(article.publishedAt, lang)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
          <Link
            to="/news"
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:gap-2.5"
          >
            {tr("सभी खबरें")} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AdSlot({ ad, className }: { ad?: Ad; className?: string }) {
  const { lang } = useLang();
  const tr = useTr();
  const adLabel = lang === "en" ? "Advertisement" : "विज्ञापन";
  if (!ad) {
    return (
      <div className={cn("border border-dashed border-border px-4 py-7 text-center", className)}>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{adLabel}</p>
        <p className="mt-2 text-[14.5px] text-muted-foreground">{tr("यहाँ आपका विज्ञापन हो सकता है")}</p>
        <Link to="/advertise" className="mt-1 inline-block text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline">
          {tr("दरें देखें →")}
        </Link>
      </div>
    );
  }
  return (
    <a
      href={ad.targetUrl}
      target="_blank"
      rel="noreferrer noopener sponsored"
      className={cn("group block border border-border", className)}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {adLabel}
        </span>
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground/60">{ad.sponsor}</span>
      </div>
      <SmartImage src={ad.imageUrl} alt={ad.title} ratio="aspect-[16/7]" />
      <p className="truncate px-3 py-2 text-[14px] font-medium group-hover:text-primary">{ad.title}</p>
    </a>
  );
}

export function Sidebar({
  trending,
  popular,
  ad,
}: {
  trending: Article[];
  popular: Article[];
  ad?: Ad;
}) {
  const { lang } = useLang();
  const tr = useTr();
  return (
    <aside className="space-y-8">
      <div>
        <div className="flex items-center justify-between border-b border-foreground/80 pb-2">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-foreground">
            {tr("ट्रेंडिंग")}
          </h2>
          <TrendingUp className="h-3.5 w-3.5 text-primary" />
        </div>
        <ol className="divide-y divide-border">
          {trending.slice(0, 5).map((article, index) => (
            <li key={article.id} className="flex gap-3 py-3">
              <span className="font-serif text-[21px] font-bold leading-none text-primary/80">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <Link
                  to={`/news/${article.slug}`}
                  className="clamp-2 font-serif text-[15.5px] font-semibold leading-snug hover:text-primary"
                >
                  {article.title}
                </Link>
                <p className="mt-1 text-[12px] uppercase tracking-[0.08em] text-muted-foreground">
                  {article.category?.name} · {formatNumber(article.views)} {lang === "en" ? "views" : "व्यूज़"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <AdSlot ad={ad} />

      <div className="border border-border">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          <Eye className="h-3.5 w-3.5 text-primary" />
          <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em]">
            {tr("सबसे ज़्यादा पढ़ी गई")}
          </h3>
        </div>
        <ul className="divide-y divide-border px-4">
          {popular.slice(0, 5).map((article) => (
            <li key={article.id} className="py-3">
              <Link
                to={`/news/${article.slug}`}
                className="clamp-2 text-[14.5px] font-semibold leading-snug hover:text-primary"
              >
                {article.title}
              </Link>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                {formatDate(article.publishedAt, lang)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <NewsletterCard />
    </aside>
  );
}

export function NewsletterCard() {
  const tr = useTr();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      await postData("/public/newsletter", { email: email.trim() });
      toast.success(tr("सब्सक्रिप्शन सफल — धन्यवाद!"));
      setEmail("");
    } catch (error) {
      toast.error(apiMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#0d0f12] p-5 text-white">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">{tr("न्यूज़लेटर")}</p>
      <h3 className="mt-2 font-serif text-[19px] font-bold leading-snug text-white">
        {tr("सुबह की खबरें, सीधे इनबॉक्स में")}
      </h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">
        {tr("हरदा की 10 बड़ी खबरें हर सुबह 8 बजे। कोई स्पैम नहीं।")}
      </p>
      <form onSubmit={submit} className="mt-3 space-y-2">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={tr("आपका ईमेल")}
          aria-label={tr("ईमेल पता")}
          className="rounded-none border-white/15 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-white/40 focus-visible:ring-white/20"
        />
        <Button type="submit" className="w-full" disabled={busy}>
          <Send /> {busy ? tr("भेज रहे हैं…") : tr("सब्सक्राइब करें")}
        </Button>
      </form>
    </div>
  );
}

export function CategoriesGrid({ categories }: { categories: Category[] }) {
  const tr = useTr();
  if (!categories.length) return null;
  return (
    <section className="container-page mt-12">
      <SectionHeading
        title={tr("जिला समाचार")}
        subtitle={tr("श्रेणी के अनुसार हरदा की खबरें पढ़ें")}
        action={
          <Link to="/news" className="text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline">
            {tr("सभी श्रेणियाँ →")}
          </Link>
        }
      />
      <div className="mt-5 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug}`}
            className="group flex items-center justify-between gap-3 border-b border-r border-border px-4 py-3 transition-colors hover:bg-muted/60"
          >
            <span className="text-[15px] font-semibold leading-tight group-hover:text-primary">
              {category.name}
            </span>
            <span className="flex items-center gap-2 font-latin text-[12.5px] tabular-nums text-muted-foreground">
              {category.articleCount ?? 0}
              <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const EVENT_TYPES: Record<string, string> = {
  FESTIVAL: "त्योहार",
  CULTURAL: "सांस्कृतिक",
  COMMUNITY: "सामुदायिक",
  SCHOOL: "स्कूल",
  COLLEGE: "कॉलेज",
  MEETING: "बैठक",
  SPORTS: "खेल",
};

export function EventsRow({ events }: { events: EventItem[] }) {
  const tr = useTr();
  if (!events.length) return null;
  return (
    <section className="container-page mt-12">
      <SectionHeading
        title={tr("हरदा गतिविधियाँ")}
        subtitle={tr("आगामी कार्यक्रम, त्योहार और सामुदायिक आयोजन")}
        action={
          <Link to="/activities" className="text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline">
            {tr("सभी कार्यक्रम →")}
          </Link>
        }
      />
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {events.slice(0, 3).map((event) => {
          const start = new Date(event.startAt);
          return (
            <article key={event.id} className="group border border-border">
              <Link to={`/activities/${event.slug}`} className="relative block overflow-hidden">
                <SmartImage
                  src={event.imageUrl}
                  alt={event.title}
                  ratio="aspect-[16/9]"
                  className="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute left-3 top-3 border border-border bg-background text-center">
                  <div className="bg-brand px-2.5 py-0.5 font-latin text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand-foreground">
                    {start.toLocaleString("hi-IN", { month: "short" })}
                  </div>
                  <div className="px-2.5 py-1 font-serif text-lg font-bold leading-none">{start.getDate()}</div>
                </div>
              </Link>
              <div className="p-4">
                <span className="kicker">{tr(EVENT_TYPES[event.type] || event.type)}</span>
                <h3 className="mt-2 font-serif text-[17.5px] font-bold leading-snug group-hover:text-primary">
                  <Link to={`/activities/${event.slug}`}>{event.title}</Link>
                </h3>
                <div className="mt-2.5 space-y-1.5 text-[13.5px] text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="h-3 w-3 text-primary" />
                    {formatEventRange(event.startAt, event.endAt)} · {formatTime(event.startAt)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-primary" />
                    {event.venue || event.location}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function DoctorsRow({ doctors }: { doctors: Doctor[] }) {
  const tr = useTr();
  if (!doctors.length) return null;
  return (
    <section className="container-page mt-12">
      <SectionHeading
        title={tr("हरदा डॉक्टर")}
        subtitle={tr("सत्यापित चिकित्सक एवं क्लिनिक जानकारी")}
        action={
          <Link to="/doctors" className="text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline">
            {tr("पूरी सूची →")}
          </Link>
        }
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {doctors.slice(0, 4).map((doctor) => (
          <Link
            key={doctor.id}
            to={`/doctors/${doctor.slug}`}
            className="group flex gap-3 border border-border p-4 transition-colors hover:border-primary/40"
          >
            <SmartImage
              src={doctor.imageUrl}
              alt={doctor.name}
              ratio="aspect-square"
              wrapperClassName="w-16 shrink-0"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1 font-serif text-[16px] font-bold leading-tight group-hover:text-primary">
                <span className="truncate">{doctor.name}</span>
                {doctor.verified ? <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> : null}
              </p>
              <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.06em] text-primary">
                {doctor.specialisation?.name}
              </p>
              <p className="mt-1 clamp-2 text-[12.5px] leading-snug text-muted-foreground">
                {doctor.qualification}
              </p>
              <p className="mt-1 text-[12.5px] text-muted-foreground">{doctor.clinic?.area}</p>
            </div>
          </Link>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
        <Stethoscope className="h-3.5 w-3.5" />
        {tr("केवल सत्यापित जानकारी। आपात स्थिति में तुरंत 108 पर संपर्क करें।")}
      </p>
    </section>
  );
}

export function AnnouncementsStrip({ items }: { items: Article[] }) {
  const tr = useTr();
  if (!items.length) return null;
  return (
    <section className="container-page mt-9">
      <div className="border-y border-border border-l-2 border-l-primary bg-muted/40 px-4 py-4">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-primary" />
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-foreground">
            {tr("सार्वजनिक सूचनाएँ")}
          </h2>
          <Link
            to="/category/announcements"
            className="ml-auto text-[12px] font-bold uppercase tracking-[0.1em] text-primary hover:underline"
          >
            {tr("सभी →")}
          </Link>
        </div>
        <ul className="mt-3 grid gap-x-8 gap-y-2 md:grid-cols-2">
          {items.slice(0, 4).map((item) => (
            <li key={item.id} className="flex items-start gap-2.5 text-[14.5px]">
              <span className="mt-[9px] h-px w-3 shrink-0 bg-primary" />
              <Link to={`/news/${item.slug}`} className="leading-snug hover:text-primary">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function GalleryGrid({ items }: { items: { id: number; url: string; caption?: string | null }[] }) {
  const tr = useTr();
  if (!items.length) return null;
  return (
    <section className="container-page mt-12">
      <SectionHeading title={tr("फोटो गैलरी")} subtitle={tr("हरदा की तस्वीरों में")} />
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.slice(0, 4).map((item, index) => (
          <figure
            key={item.id}
            className={cn("group relative overflow-hidden bg-muted", index === 0 && "md:col-span-2 md:row-span-2")}
          >
            <SmartImage
              src={item.url}
              alt={item.caption || tr("हरदा की तस्वीर")}
              ratio={index === 0 ? "aspect-[4/3] md:aspect-[3/2]" : "aspect-[4/3]"}
              className="transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 text-[12.5px] font-medium leading-snug text-white">
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function VideosRow({ articles }: { articles: Article[] }) {
  const tr = useTr();
  if (!articles.length) return null;
  return (
    <section className="container-page mt-12">
      <SectionHeading title={tr("वीडियो न्यूज़")} subtitle={tr("देखिए हरदा की खबरें वीडियो में")} />
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((article) => (
          <Link key={article.id} to={`/news/${article.slug}`} className="group">
            <div className="relative overflow-hidden bg-muted">
              <SmartImage
                src={article.imageUrl}
                alt={article.title}
                ratio="aspect-video"
                className="transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="grid h-11 w-11 place-items-center border border-white/70 bg-black/30 text-white backdrop-blur-sm transition-colors group-hover:bg-primary group-hover:border-primary">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </span>
              </div>
              <span className="absolute bottom-2 right-2 bg-black/75 px-1.5 py-0.5 font-latin text-[10.5px] font-bold uppercase tracking-[0.12em] text-white">
                {tr("वीडियो")}
              </span>
            </div>
            <h3 className="mt-3 clamp-2 font-serif text-[17px] font-semibold leading-snug group-hover:text-primary">
              {article.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.06em] text-muted-foreground">
              <Clock className="h-3 w-3" /> {formatDate(article.publishedAt)} · {article.readingTime} मिनट
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

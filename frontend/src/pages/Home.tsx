import { Link } from "react-router-dom";
import { Megaphone, Newspaper } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import type { HomeData } from "@/types";
import { CardSkeleton, ErrorState, SectionHeading, EmptyState } from "@/components/common/States";
import { useTr } from "@/lib/i18n";
import { ArticleCard } from "@/components/news/ArticleCard";
import {
  AnnouncementsStrip,
  CategoriesGrid,
  DoctorsRow,
  EventsRow,
  GalleryGrid,
  HeroSection,
  SearchStrip,
  Sidebar,
  VideosRow,
} from "@/components/home/HomeSections";

export default function Home() {
  const tr = useTr();
  const { data, loading, error, reload } = useApi<HomeData>(() => getData<HomeData>("/public/home"), []);

  useSeo({
    title: data?.settings?.seoTitle || "हरदा लाइव — हरदा की हर खबर, सबसे पहले",
    description:
      data?.settings?.seoDescription ||
      data?.settings?.tagline ||
      "हरदा जिले की स्थानीय खबरें, इवेंट्स, खेल और सत्यापित डॉक्टर जानकारी।",
  });

  if (loading) {
    return (
      <div className="container-page space-y-8 py-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="aspect-[16/9] animate-pulse bg-muted" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2 border-b border-border pb-4">
                <div className="h-2.5 w-16 animate-pulse bg-muted" />
                <div className="h-3.5 w-full animate-pulse bg-muted" />
                <div className="h-3.5 w-2/3 animate-pulse bg-muted" />
              </div>
            ))}
          </div>
        </div>
        <CardSkeleton count={3} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container-page py-10">
        <ErrorState message={error || "होम डेटा उपलब्ध नहीं"} onRetry={reload} />
        <p className="mt-3 text-center text-xs text-muted-foreground">
          बैकएंड चालू करने के लिए <code className="rounded bg-muted px-1">backend</code> फ़ोल्डर में{" "}
          <code className="rounded bg-muted px-1">mvn spring-boot:run</code> चलाएँ।
        </p>
      </div>
    );
  }

  const leadAd = data.ads?.find((ad) => ad.position === "SIDEBAR");
  const heroPool = [...data.featured, ...data.latest]
    .filter((article, index, list) => list.findIndex((item) => item.id === article.id) === index)
    .slice(0, 6);
  const hasContent =
    data.featured.length || data.latest.length || data.trending.length || data.categories.length;

  if (!hasContent) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title={tr("अभी कोई खबर प्रकाशित नहीं हुई")}
          description={tr("एडमिन पैनल से पहली खबर प्रकाशित करें — होमपेज स्वतः भर जाएगा।")}
          action={
            <Link to="/admin/login" className="text-[15px] font-semibold text-primary hover:underline">
              {tr("एडमिन पैनल खोलें →")}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-4">
      <h1 className="sr-only">हरदा लाइव — हरदा की हर खबर, सबसे पहले</h1>
      <SearchStrip categories={data.categories} />
      <HeroSection featured={heroPool.length ? heroPool : data.latest} latest={data.latest} />
      <AnnouncementsStrip items={data.announcements} />
      <CategoriesGrid categories={data.categories} />

      <section className="container-page mt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionHeading
              title={tr("ताज़ा खबरें")}
              subtitle={tr("हरदा जिले से अभी की अपडेट")}
              action={
                <Link to="/news" className="text-[13px] font-semibold text-primary hover:underline">
                  {tr("सभी खबरें →")}
                </Link>
              }
            />
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {data.latest.slice(0, 6).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            {data.latest.length === 0 ? <EmptyState /> : null}
          </div>
          <div className="lg:col-span-4">
            <Sidebar trending={data.trending} popular={data.popular} ad={leadAd} />
          </div>
        </div>
      </section>

      <EventsRow events={data.events} />
      <VideosRow articles={data.videos} />
      <DoctorsRow doctors={data.doctors} />
      <GalleryGrid items={data.gallery} />

      <section className="container-page mt-14">
        <SectionHeading
          title={tr("आप भी भेजें")}
          subtitle={tr("खबर हो या प्रचार — नीचे फ़ॉर्म में विवरण भरें, हमारी टीम संपर्क करेगी")}
        />
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="border border-border p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-brand text-brand-foreground">
                <Newspaper className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-[1.3rem] font-bold leading-tight">
                  {tr("खबर या सूचना भेजें")}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">
                  {tr(
                    "मोहल्ले, गाँव या शहर की खबर, शिकायत या सूचना पूरी जानकारी के साथ भेजें। सत्यापन के बाद प्रकाशित होगी।",
                  )}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
              <li>{tr("— शीर्षक, स्थान और खबर का विवरण")}</li>
              <li>{tr("— आपका नाम, फ़ोन और ईमेल")}</li>
              <li>{tr("— फोटो लिंक (वैकल्पिक)")}</li>
            </ul>
            <Link
              to="/submit-news"
              className="mt-5 inline-flex h-11 items-center bg-primary px-5 text-[13px] font-bold uppercase tracking-[0.08em] text-primary-foreground hover:bg-primary/90"
            >
              {tr("खबर भेजें →")}
            </Link>
          </div>

          <div className="border border-border p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                <Megaphone className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-[1.3rem] font-bold leading-tight">
                  {tr("विज्ञापन या प्रचार कराएँ")}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">
                  {tr(
                    "दुकान, ऑफर, कार्यक्रम या किसी भी चीज़ का प्रचार हरदा के दर्शकों तक पहुँचाएँ। पैकेज और रेट की जानकारी लें।",
                  )}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
              <li>{tr("— बिज़नेस का नाम और संपर्क नंबर")}</li>
              <li>{tr("— क्या प्रचार करना है और कब तक")}</li>
              <li>{tr("— बजट या पैकेज (वैकल्पिक)")}</li>
            </ul>
            <Link
              to="/advertise"
              className="mt-5 inline-flex h-11 items-center border border-border px-5 text-[13px] font-bold uppercase tracking-[0.08em] hover:border-primary hover:text-primary"
            >
              {tr("प्रचार की जानकारी लें →")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

import { Link } from "react-router-dom";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import type { HomeData } from "@/types";
import { CardSkeleton, ErrorState, SectionHeading, EmptyState } from "@/components/common/States";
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
          title="अभी कोई खबर प्रकाशित नहीं हुई"
          description="एडमिन पैनल से पहली खबर प्रकाशित करें — होमपेज स्वतः भर जाएगा।"
          action={
            <Link to="/admin/login" className="text-[15px] font-semibold text-primary hover:underline">
              एडमिन पैनल खोलें →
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
              title="ताज़ा खबरें"
              subtitle="हरदा जिले से अभी की अपडेट"
              action={
                <Link to="/news" className="text-[13px] font-semibold text-primary hover:underline">
                  सभी खबरें →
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
        <div className="flex flex-col gap-5 border-y border-border py-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="kicker">आपकी आवाज़</p>
            <h2 className="mt-2 font-serif text-[1.7rem] font-bold tracking-tight sm:text-[2rem]">
              आपके इलाके की खबर, सबसे पहले हरदा लाइव पर।
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
              कोई खबर, शिकायत या सुझाव है? हमें भेजें — हमारी टीम सत्यापन के बाद प्रकाशित करेगी।
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/submit-news"
              className="inline-flex h-11 items-center bg-primary px-5 text-[13px] font-bold uppercase tracking-[0.08em] text-primary-foreground hover:bg-primary/90"
            >
              खबर भेजें
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center border border-border px-5 text-[13px] font-bold uppercase tracking-[0.08em] hover:border-primary hover:text-primary"
            >
              संपर्क करें
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

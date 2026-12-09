import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Facebook,
  Flag,
  Link2,
  MessageSquare,
  Printer,
  Share2,
  Type,
  Twitter,
  User,
} from "lucide-react";
import { getData, postData, apiMessage, SITE_URL } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { useLang } from "@/lib/i18n";
import { useBookmarks } from "@/context/bookmarks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SmartImage } from "@/components/common/SmartImage";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/States";
import { ArticleCard } from "@/components/news/ArticleCard";
import { AdSlot } from "@/components/home/HomeSections";
import { toast } from "sonner";
import type { Article, Comment } from "@/types";

interface ArticleDetailResponse extends Article {
  related: Article[];
  previous: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  comments: Comment[];
}

export default function ArticleDetail() {
  const { slug = "" } = useParams();
  const { lang } = useLang();
  const { isBookmarked, toggle } = useBookmarks();
  const [progress, setProgress] = useState(0);
  const [fontScale, setFontScale] = useState(1);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [localComments, setLocalComments] = useState<Comment[]>([]);
  const articleRef = useRef<HTMLDivElement>(null);

  const { data, loading, error, reload } = useApi<ArticleDetailResponse>(
    () => getData<ArticleDetailResponse>(`/public/articles/${slug}`),
    [slug],
  );

  useEffect(() => {
    setLocalComments([]);
    setFontScale(1);
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const element = articleRef.current;
      if (!element) return;
      const start = element.offsetTop;
      const total = element.offsetHeight - window.innerHeight * 0.6;
      const current = window.scrollY - start;
      setProgress(Math.min(100, Math.max(0, (current / Math.max(1, total)) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [data]);

  const jsonLd = useMemo(() => {
    if (!data) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: data.title,
      image: data.imageUrl ? [data.imageUrl.startsWith("http") ? data.imageUrl : `${SITE_URL}${data.imageUrl}`] : [],
      datePublished: data.publishedAt,
      dateModified: data.updatedAt || data.publishedAt,
      author: [{ "@type": "Person", name: data.author?.name || "हरदा लाइव" }],
      publisher: { "@type": "Organization", name: "हरदा लाइव" },
      mainEntityOfPage: `${SITE_URL}/news/${data.slug}`,
      description: data.excerpt,
      articleSection: data.category?.name,
    };
  }, [data]);

  useSeo({
    title: data?.seoTitle || data?.title || "खबर",
    description: data?.seoDescription || data?.excerpt || "",
    image: data?.imageUrl,
    type: "article",
    publishedAt: data?.publishedAt,
    updatedAt: data?.updatedAt,
    author: data?.author?.name,
    jsonLd,
  });

  if (loading) return <PageLoader label="खबर लोड हो रही है…" />;
  if (error || !data) {
    return (
      <div className="container-page py-10">
        <ErrorState message={error || "खबर नहीं मिली"} onRetry={reload} />
        <div className="mt-4 text-center">
          <Button variant="outline" asChild>
            <Link to="/news">सभी खबरें देखें</Link>
          </Button>
        </div>
      </div>
    );
  }

  const shareUrl = `${SITE_URL}/news/${data.slug}`;
  const title = lang === "en" && data.titleEn ? data.titleEn : data.title;
  const content = lang === "en" && data.contentEn ? data.contentEn : data.content;
  const comments = [...localComments, ...(data.comments || [])];
  const saved = isBookmarked(data.id);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("लिंक कॉपी हो गया");
    } catch {
      toast.error("लिंक कॉपी नहीं हो सका");
    }
  };

  const submitReport = async () => {
    if (reportText.trim().length < 10) {
      toast.error("कृपया कम से कम 10 अक्षर लिखें");
      return;
    }
    setReportBusy(true);
    try {
      await postData("/public/contact", {
        name: "पाठक",
        email: "reader@hardalive.in",
        subject: `गलती की शिकायत: ${data.title}`.slice(0, 150),
        message: reportText,
      });
      toast.success("शिकायत दर्ज हो गई — धन्यवाद");
      setReportOpen(false);
      setReportText("");
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setReportBusy(false);
    }
  };

  const submitComment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (commentName.trim().length < 2 || commentText.trim().length < 5) {
      toast.error("नाम और टिप्पणी भरें");
      return;
    }
    setCommentBusy(true);
    try {
      const created = await postData<Comment>(`/public/articles/${data.id}/comments`, {
        authorName: commentName.trim(),
        content: commentText.trim(),
      });
      setLocalComments((current) => [created, ...current]);
      setCommentText("");
      toast.success("टिप्पणी मॉडरेशन के बाद प्रकाशित होगी");
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setCommentBusy(false);
    }
  };

  return (
    <div>
      <div className="sticky top-0 z-30 h-0.5 w-full bg-muted no-print">
        <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <article className="container-page py-6" ref={articleRef}>
        <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
          <Link to="/" className="hover:text-primary">होम</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/news" className="hover:text-primary">हरदा न्यूज़</Link>
          {data.category ? (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link to={`/category/${data.category.slug}`} className="hover:text-primary">
                {data.category.name}
              </Link>
            </>
          ) : null}
        </nav>

        <div className="mt-4 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              {data.breaking ? <Badge className="rounded-sm">ब्रेकिंग</Badge> : null}
              {data.category ? (
                <Link to={`/category/${data.category.slug}`}>
                  <Badge variant="accent" className="rounded-sm">{data.category.name}</Badge>
                </Link>
              ) : null}
              {data.sponsored ? <Badge variant="muted" className="rounded-sm">विज्ञापन</Badge> : null}
            </div>

            <h1 className="mt-3 font-serif text-[2rem] font-extrabold leading-[1.22] sm:text-[2.4rem] lg:text-[2.9rem]">
              {title}
            </h1>
            {data.excerpt ? (
              <p className="mt-3 border-l-[3px] border-brand pl-3.5 font-serif text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">
                {lang === "en" && data.excerptEn ? data.excerptEn : data.excerpt}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-primary-soft font-serif font-bold text-primary">
                  {data.author?.avatarUrl ? (
                    <img src={data.author.avatarUrl} alt={data.author.name} className="h-full w-full object-cover" />
                  ) : (
                    data.author?.name?.charAt(0) || <User className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-[15.5px] font-semibold">{data.author?.name || "हरदा लाइव टीम"}</p>
                  <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted-foreground">
                    <span>प्रकाशित: {formatDateTime(data.publishedAt, lang)}</span>
                    {data.updatedAt && data.updatedAt !== data.publishedAt ? (
                      <span>· अपडेट: {formatDateTime(data.updatedAt, lang)}</span>
                    ) : null}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[12.5px] text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {data.readingTime} मिनट</span>
                <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {formatNumber(data.views)}</span>
              </div>
            </div>

            {data.imageUrl ? (
              <figure className="mt-5">
                <SmartImage
                  src={data.imageUrl}
                  alt={data.imageAlt || title}
                  ratio="aspect-[16/9]"
                  priority
                  className="rounded-lg"
                />
                <figcaption className="mt-2 text-[12.5px] text-muted-foreground">
                  {data.imageAlt || title} — हरदा लाइव फ़ाइल फ़ोटो
                </figcaption>
              </figure>
            ) : null}

            <div className="mt-5 flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 px-3 py-2 no-print">
              <div className="flex items-center gap-1.5">
                <Type className="h-4 w-4 text-muted-foreground" />
                <span className="text-[13px] text-muted-foreground">पाठ आकार</span>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setFontScale((s) => Math.max(0.9, +(s - 0.1).toFixed(2)))}>
                  A−
                </Button>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setFontScale(1)}>
                  A
                </Button>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(2)))}>
                  A+
                </Button>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" className="h-8" onClick={() => toggle(data.id)}>
                  {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
                  <span className="hidden sm:inline">{saved ? "सेव किया" : "सेव करें"}</span>
                </Button>
                <Button size="sm" variant="ghost" className="h-8" onClick={copyLink}>
                  <Copy /> <span className="hidden sm:inline">लिंक</span>
                </Button>
                <Button size="sm" variant="ghost" className="h-8" onClick={() => window.print()}>
                  <Printer /> <span className="hidden sm:inline">प्रिंट</span>
                </Button>
              </div>
            </div>

            <div
              className="article-body mt-6"
              style={{ fontSize: `${fontScale}rem` }}
              dangerouslySetInnerHTML={{ __html: content }}
            />

            {data.gallery?.length ? (
              <section className="mt-8">
                <h2 className="font-serif text-xl font-bold">फोटो गैलरी</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {data.gallery.map((image) => (
                    <figure key={image.id}>
                      <SmartImage src={image.url} alt={image.caption || title} ratio="aspect-[4/3]" className="rounded-md" />
                      {image.caption ? (
                        <figcaption className="mt-1.5 text-[12.5px] text-muted-foreground">{image.caption}</figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            {data.videoUrl ? (
              <section className="mt-8">
                <h2 className="font-serif text-xl font-bold">वीडियो</h2>
                <div className="mt-3 aspect-video overflow-hidden rounded-lg bg-black">
                  <iframe
                    src={data.videoUrl}
                    title={title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </section>
            ) : null}

            {data.tags?.length ? (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold uppercase tracking-wide text-muted-foreground">टैग:</span>
                {data.tags.map((tag) => (
                  <Link key={tag.id} to={`/search?q=${encodeURIComponent(tag.name)}`}>
                    <Badge variant="outline" className="rounded-sm">#{tag.name}</Badge>
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 no-print">
              <div className="flex items-center gap-2 text-[15.5px] font-semibold">
                <Share2 className="h-4 w-4 text-primary" /> खबर शेयर करें
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" className="bg-[#25D366] hover:bg-[#1eb955]" asChild>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${shareUrl}`)}`} target="_blank" rel="noreferrer">
                    <MessageSquare /> WhatsApp
                  </a>
                </Button>
                <Button size="sm" className="bg-[#1877F2] hover:bg-[#0f63cf]" asChild>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">
                    <Facebook /> Facebook
                  </a>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">
                    <Twitter /> X
                  </a>
                </Button>
                <Button size="sm" variant="outline" onClick={copyLink}>
                  <Link2 /> लिंक कॉपी
                </Button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
              <p className="text-[13px] text-muted-foreground">कोई तथ्य गलत लगा?</p>
              <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                <Flag /> गलती की शिकायत करें
              </Button>
            </div>

            <section className="mt-10 no-print">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
                <MessageSquare className="h-5 w-5 text-primary" /> टिप्पणियाँ ({comments.length})
              </h2>
              <form onSubmit={submitComment} className="mt-4 surface space-y-3 p-4">
                <Input
                  value={commentName}
                  onChange={(event) => setCommentName(event.target.value)}
                  placeholder="आपका नाम"
                  maxLength={80}
                  required
                />
                <Textarea
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="अपनी राय लिखें…"
                  maxLength={1000}
                  required
                />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12.5px] text-muted-foreground">
                    टिप्पणियाँ मॉडरेशन के बाद प्रकाशित होती हैं।
                  </p>
                  <Button type="submit" size="sm" disabled={commentBusy}>
                    {commentBusy ? "भेज रहे हैं…" : "टिप्पणी भेजें"}
                  </Button>
                </div>
              </form>
              <ul className="mt-5 space-y-4">
                {comments.map((comment) => (
                  <li key={comment.id} className="border-b border-border pb-4">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-muted text-[12.5px] font-bold text-muted-foreground">
                        {comment.authorName?.charAt(0)}
                      </span>
                      <div>
                        <p className="text-[14.5px] font-semibold">{comment.authorName}</p>
                        <p className="text-[12.5px] text-muted-foreground">{formatDateTime(comment.createdAt, lang)}</p>
                      </div>
                      {!comment.approved ? (
                        <Badge variant="muted" className="ml-auto rounded-sm">मॉडरेशन में</Badge>
                      ) : null}
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{comment.content}</p>
                  </li>
                ))}
                {comments.length === 0 ? (
                  <li className="text-[14.5px] text-muted-foreground">पहली टिप्पणी आपकी हो सकती है।</li>
                ) : null}
              </ul>
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-4 space-y-6">
              <AdSlot />
              <div className="surface p-4">
                <h2 className="font-serif text-base font-bold">लेखक के बारे में</h2>
                <div className="mt-3 flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-primary-soft font-serif text-lg font-bold text-primary">
                    {data.author?.name?.charAt(0) || "न"}
                  </div>
                  <div>
                    <p className="text-[15.5px] font-semibold">{data.author?.name || "हरदा लाइव टीम"}</p>
                    <p className="text-xs text-muted-foreground">हरदा स्थानीय संवाददाता</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  हरदा लाइव की संपादकीय टीम स्थानीय घटनाओं की स्वतंत्र और सत्यापित रिपोर्टिंग करती है।
                </p>
              </div>

              {data.related?.length ? (
                <div className="surface p-4">
                  <h2 className="font-serif text-base font-bold">संबंधित खबरें</h2>
                  <div className="mt-3 space-y-3">
                    {data.related.slice(0, 4).map((article) => (
                      <ArticleCard key={article.id} article={article} variant="horizontal" showExcerpt={false} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        <nav className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {data.previous ? (
            <Link
              to={`/news/${data.previous.slug}`}
              className="group surface flex items-start gap-3 p-4 hover:border-primary/40"
            >
              <ChevronLeft className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">पिछली खबर</p>
                <p className="mt-0.5 clamp-2 text-sm font-semibold group-hover:text-primary">{data.previous.title}</p>
              </div>
            </Link>
          ) : (
            <span />
          )}
          {data.next ? (
            <Link
              to={`/news/${data.next.slug}`}
              className="group surface flex items-start gap-3 p-4 text-right hover:border-primary/40 sm:flex-row-reverse"
            >
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">अगली खबर</p>
                <p className="mt-0.5 clamp-2 text-sm font-semibold group-hover:text-primary">{data.next.title}</p>
              </div>
            </Link>
          ) : null}
        </nav>

        {data.related?.length ? (
          <section className="mt-12">
            <h2 className="font-serif text-xl font-bold">आपके लिए और खबरें</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.related.slice(0, 3).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        ) : null}
      </article>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>गलती की शिकायत करें</DialogTitle>
            <DialogDescription>
              कृपया बताएँ कि इस खबर में क्या गलत है। हमारी संपादकीय टीम जाँच करेगी।
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reportText}
            onChange={(event) => setReportText(event.target.value)}
            placeholder="जैसे: तारीख गलत है, नाम की स्पेलिंग गलत है…"
            maxLength={1000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportOpen(false)}>रद्द करें</Button>
            <Button onClick={submitReport} disabled={reportBusy}>
              {reportBusy ? "भेज रहे हैं…" : "शिकायत भेजें"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

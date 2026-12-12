import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";
import { formatDate } from "@/lib/format";
import { useLang, useTr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Article } from "@/types";

interface Props {
  article: Article;
  variant?: "default" | "overlay" | "horizontal" | "compact" | "hero";
  showExcerpt?: boolean;
  priority?: boolean;
  className?: string;
}

export function CategoryTag({ article }: { article: Article }) {
  if (!article.category) return null;
  return (
    <span className={cn("kicker", article.breaking && "text-primary")}>
      {article.category.name}
    </span>
  );
}

function MetaRow({ article, tone = "muted" }: { article: Article; tone?: "muted" | "light" }) {
  const { lang } = useLang();
  const tr = useTr();
  const muted = tone === "light" ? "text-white/70" : "text-muted-foreground";
  const dot = tone === "light" ? "bg-white/30" : "bg-border";
  return (
    <div className={cn("flex flex-wrap items-center gap-2 text-[12.5px]", muted)}>
      <span>{formatDate(article.publishedAt, lang)}</span>
      <span className={cn("h-2.5 w-px", dot)} />
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" /> {article.readingTime} {tr("मिनट")}
      </span>
    </div>
  );
}

export function ArticleCard({
  article,
  variant = "default",
  showExcerpt = true,
  priority = false,
  className,
}: Props) {
  const { lang } = useLang();
  const tr = useTr();
  const href = `/news/${article.slug}`;
  const title = lang === "en" && article.titleEn ? article.titleEn : article.title;
  const excerpt = lang === "en" && article.excerptEn ? article.excerptEn : article.excerpt;

  if (variant === "overlay" || variant === "hero") {
    const big = variant === "hero";
    return (
      <article className={cn("group relative overflow-hidden bg-muted", className)}>
        <Link to={href} className="block">
          <SmartImage
            src={article.imageUrl}
            alt={article.imageAlt || title}
            ratio={big ? "aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.6/1]" : "aspect-[16/10]"}
            priority={priority}
            className="transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/15" />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              {article.category ? (
                <span className="bg-primary px-1.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-primary-foreground">
                  {article.category.name}
                </span>
              ) : null}
              {article.breaking ? (
                <span className="border border-white/30 px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white">
                  {tr("ब्रेकिंग")}
                </span>
              ) : null}
              {article.sponsored ? (
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/60">
                  {lang === "en" ? "Sponsored" : "विज्ञापन"}
                </span>
              ) : null}
            </div>
            <h3
              className={cn(
                "font-serif font-bold leading-[1.25] text-white",
                big ? "text-[1.75rem] sm:text-[2.15rem] lg:text-[2.6rem]" : "text-xl sm:text-[1.4rem]",
              )}
            >
              {title}
            </h3>
            {showExcerpt && excerpt ? (
              <p
                className={cn(
                  "mt-2 max-w-2xl text-white/75",
                  big ? "line-clamp-2 text-[14px] sm:text-[15.5px]" : "clamp-2 text-[14.5px]",
                )}
              >
                {excerpt}
              </p>
            ) : null}
            <div className="mt-3 flex items-center gap-2 text-[12.5px] text-white/60">
              <span className="font-medium text-white/80">{article.author?.name}</span>
              <span className="h-2.5 w-px bg-white/25" />
              <span>{formatDate(article.publishedAt, lang)}</span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "horizontal" || variant === "compact") {
    const compact = variant === "compact";
    return (
      <article className={cn("group flex gap-3.5", className)}>
        {!compact ? (
          <Link to={href} className="w-[92px] shrink-0 overflow-hidden sm:w-[108px]">
            <SmartImage
              src={article.imageUrl}
              alt={article.imageAlt || title}
              ratio="aspect-[4/3]"
              className="transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          <CategoryTag article={article} />
          <h3
            className={cn(
              "mt-1.5 font-serif font-semibold leading-snug text-foreground transition-colors group-hover:text-primary",
              compact ? "text-[15px]" : "text-[16px] sm:text-[17px]",
            )}
          >
            <Link to={href}>{title}</Link>
          </h3>
          <div className="mt-1.5">
            <MetaRow article={article} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group flex h-full flex-col", className)}>
      <Link to={href} className="block overflow-hidden bg-muted">
        <SmartImage
          src={article.imageUrl}
          alt={article.imageAlt || title}
          priority={priority}
          className="transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryTag article={article} />
          {article.sponsored ? (
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {lang === "en" ? "Sponsored" : "विज्ञापन"}
            </span>
          ) : null}
        </div>
        <h3 className="mt-2 font-serif text-[19px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-[20px]">
          <Link to={href}>{title}</Link>
        </h3>
        {showExcerpt && excerpt ? (
          <p className="mt-2 clamp-3 text-[14.5px] leading-relaxed text-muted-foreground">{excerpt}</p>
        ) : null}
        <div className="mt-auto pt-3">
          <MetaRow article={article} />
        </div>
      </div>
    </article>
  );
}

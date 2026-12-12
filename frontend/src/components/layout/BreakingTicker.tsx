import { Link } from "react-router-dom";
import { Radio } from "lucide-react";
import type { Article } from "@/types";
import { useTr } from "@/lib/i18n";

export function BreakingTicker({ items }: { items: Article[] }) {
  const tr = useTr();
  if (!items.length) return null;
  const loop = [...items, ...items];

  return (
    <div className="bg-brand text-brand-foreground">
      <div className="container-page flex h-11 items-center gap-3.5">
        <span className="flex shrink-0 items-center gap-1.5 border-r border-brand-foreground/25 pr-3.5 text-[12px] font-bold uppercase tracking-[0.14em]">
          <Radio className="h-3.5 w-3.5" />
          {tr("लाइव")}
        </span>
        <div className="group relative flex-1 overflow-hidden">
          <div className="flex w-max animate-ticker-scroll items-center gap-10 group-hover:[animation-play-state:paused]">
            {loop.map((article, index) => (
              <Link
                key={`${article.id}-${index}`}
                to={`/news/${article.slug}`}
                className="whitespace-nowrap text-[15px] font-medium opacity-95 hover:opacity-100 hover:underline hover:underline-offset-4"
              >
                <span className="mr-2 inline-block h-1 w-1 -translate-y-0.5 rounded-full bg-brand-foreground/50" />
                {article.title}
              </Link>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-brand to-transparent" />
        </div>
      </div>
    </div>
  );
}

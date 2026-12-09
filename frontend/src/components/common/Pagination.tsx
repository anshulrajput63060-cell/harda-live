import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  onChange,
  className,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pages: (number | "…")[] = [];
  const push = (value: number | "…") => pages.push(value);
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);

  if (start > 0) {
    push(0);
    if (start > 1) push("…");
  }
  for (let index = start; index <= end; index += 1) push(index);
  if (end < totalPages - 1) {
    if (end < totalPages - 2) push("…");
    push(totalPages - 1);
  }

  return (
    <nav className={cn("flex flex-wrap items-center justify-center gap-1", className)} aria-label="पेजिनेशन">
      <Button variant="outline" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>
        <ChevronLeft /> पिछला
      </Button>
      {pages.map((item, index) =>
        item === "…" ? (
          <span key={`gap-${index}`} className="px-2 text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            size="sm"
            variant={item === page ? "default" : "ghost"}
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
          >
            {item + 1}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
      >
        अगला <ChevronRight />
      </Button>
    </nav>
  );
}

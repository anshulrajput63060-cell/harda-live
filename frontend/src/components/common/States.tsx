import { AlertTriangle, Inbox, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/i18n";

export function SectionHeading({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const tr = useTr();
  return (
    <div className={cn("section-heading", className)}>
      <div className="min-w-0">
        <h2 className="section-title">
          <span className="min-w-0">{tr(title)}</span>
        </h2>
        {subtitle ? (
          <p className="mt-1.5 pl-[14px] text-[13.5px] text-muted-foreground">{tr(subtitle)}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 pb-0.5">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  title = "अभी कोई सामग्री उपलब्ध नहीं है",
  description = "जैसे ही नई खबरें प्रकाशित होंगी, वे यहाँ दिखाई देंगी।",
  icon: Icon = Inbox,
  action,
}: {
  title?: string;
  description?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
}) {
  const tr = useTr();
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
      <div className="border border-border bg-background p-3 text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-serif text-lg font-semibold">{tr(title)}</p>
        <p className="mx-auto mt-1 max-w-md text-[15px] text-muted-foreground">{tr(description)}</p>
      </div>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const tr = useTr();
  const offline = message.includes("सर्वर");
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-destructive/25 bg-destructive/[0.03] px-6 py-12 text-center">
      <div className="border border-destructive/20 bg-background p-3 text-destructive">
        {offline ? <WifiOff className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
      </div>
      <div>
        <p className="font-serif text-lg font-semibold">{tr("सामग्री लोड नहीं हो सकी")}</p>
        <p className="mx-auto mt-1 max-w-md text-[15px] text-muted-foreground">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw /> {tr("दोबारा कोशिश करें")}
        </Button>
      ) : null}
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = "लोड हो रहा है…" }: { label?: string }) {
  const tr = useTr();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <p className="text-[15px]">{tr(label)}</p>
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  alt: string;
  ratio?: string;
  wrapperClassName?: string;
  priority?: boolean;
}

const FALLBACK = "/images/placeholder.svg";

export function SmartImage({
  src,
  alt,
  ratio = "aspect-[16/9]",
  className,
  wrapperClassName,
  priority = false,
  ...props
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-muted", ratio, wrapperClassName)}>
      <img
        src={!src || failed ? FALLBACK : src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className={cn("h-full w-full object-cover", className)}
        {...props}
      />
    </div>
  );
}

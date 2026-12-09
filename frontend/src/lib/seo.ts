import { useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/api";

interface SeoOptions {
  title: string;
  description?: string;
  image?: string | null;
  type?: "website" | "article";
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
  jsonLd?: Record<string, unknown>;
}

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element!.setAttribute(key, value));
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
}

export function useSeo({
  title,
  description = "हरदा जिले की स्थानीय खबरें, इवेंट्स, खेल और सत्यापित डॉक्टर जानकारी।",
  image,
  type = "website",
  publishedAt,
  updatedAt,
  author,
  jsonLd,
}: SeoOptions) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    document.title = fullTitle;
    const url = window.location.href;
    const absoluteImage = image
      ? image.startsWith("http")
        ? image
        : `${SITE_URL}${image}`
      : undefined;

    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description,
    });
    if (absoluteImage) {
      upsertMeta('meta[property="og:image"]', { property: "og:image", content: absoluteImage });
      upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: absoluteImage });
      upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    }
    if (type === "article" && publishedAt) {
      upsertMeta('meta[property="article:published_time"]', {
        property: "article:published_time",
        content: publishedAt,
      });
      if (updatedAt) {
        upsertMeta('meta[property="article:modified_time"]', {
          property: "article:modified_time",
          content: updatedAt,
        });
      }
      if (author) {
        upsertMeta('meta[property="article:author"]', { property: "article:author", content: author });
      }
    }
    upsertLink("canonical", url);

    let script = document.getElementById("nv-jsonld");
    if (jsonLd) {
      if (!script) {
        script = document.createElement("script");
        script.id = "nv-jsonld";
        (script as HTMLScriptElement).type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [title, description, image, type, publishedAt, updatedAt, author, jsonLd]);
}

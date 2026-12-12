// Static demo mode: the site runs on GitHub Pages with no backend.
// Requests are answered from data/site-data.json (a snapshot of the API).
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { http } from "@/lib/api";
import type { Article, Doctor, EventItem, PageResponse } from "@/types";

interface StaticData {
  settings: unknown;
  categories: unknown[];
  specialisations: unknown[];
  home: unknown;
  breaking: Article[];
  articles: Article[];
  doctors: Doctor[];
  events: EventItem[];
  articleDetails: Record<string, unknown>;
  doctorDetails: Record<string, unknown>;
  eventDetails: Record<string, unknown>;
}

let dataPromise: Promise<StaticData> | null = null;

function loadData(): Promise<StaticData> {
  if (!dataPromise) {
    dataPromise = fetch(`${import.meta.env.BASE_URL}data/site-data.json`).then((response) => {
      if (!response.ok) throw new Error("Static data missing");
      return response.json();
    });
  }
  return dataPromise;
}

function page<T>(items: T[], params: Record<string, unknown>): PageResponse<T> {
  const size = Math.max(1, Number(params.size) || 9);
  const index = Math.max(0, Number(params.page) || 0);
  const start = index * size;
  const content = items.slice(start, start + size);
  return {
    content,
    page: index,
    size,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
    last: start + content.length >= items.length,
  };
}

function matches(text: string | null | undefined, query: string): boolean {
  return !query || (text || "").toLowerCase().includes(query.toLowerCase());
}

function sortArticles(list: Article[], sort: string): Article[] {
  const copy = [...list];
  const time = (item: Article) => (item.publishedAt ? Date.parse(item.publishedAt) : 0);
  if (sort === "oldest") copy.sort((a, b) => time(a) - time(b));
  else if (sort === "popular") copy.sort((a, b) => (b.views || 0) - (a.views || 0));
  else copy.sort((a, b) => time(b) - time(a));
  return copy;
}

function answer<T>(config: InternalAxiosRequestConfig, payload: T, status = 200): AxiosResponse<T> {
  return {
    data: { success: status < 400, data: payload } as never,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: {},
    config,
    request: null,
  };
}

async function route(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const data = await loadData();
  const url = (config.url || "").replace(/^\/+/, "").split("?")[0];
  const params = (config.params || {}) as Record<string, unknown>;
  const method = (config.method || "get").toLowerCase();

  if (method !== "get") {
    return answer(config, null);
  }

  if (url === "public/settings") return answer(config, data.settings);
  if (url === "public/categories") return answer(config, data.categories);
  if (url === "public/specialisations") return answer(config, data.specialisations);
  if (url === "public/home") return answer(config, data.home);

  if (url === "public/articles/breaking") {
    const limit = Number(params.limit) || data.breaking.length;
    return answer(config, data.breaking.slice(0, limit));
  }

  if (url === "public/articles") {
    let list = data.articles;
    if (params.category) list = list.filter((item) => item.category?.slug === params.category);
    if (params.q) list = list.filter((item) => matches(`${item.title} ${item.titleEn}`, String(params.q)));
    if (params.ids) {
      const ids = String(params.ids).split(",").filter(Boolean);
      list = list.filter((item) => ids.includes(String(item.id)));
    }
    list = sortArticles(list, String(params.sort || "latest"));
    return answer(config, page(list, params));
  }

  const articleMatch = url.match(/^public\/articles\/([^/]+)$/);
  if (articleMatch) {
    const detail = data.articleDetails[decodeURIComponent(articleMatch[1])];
    return detail ? answer(config, detail) : answer(config, null, 404);
  }

  if (url === "public/doctors") {
    let list = data.doctors;
    if (params.specialisation) {
      list = list.filter((item) => item.specialisation?.slug === params.specialisation);
    }
    if (params.q) list = list.filter((item) => matches(`${item.name} ${item.qualification}`, String(params.q)));
    return answer(config, page(list, params));
  }

  const doctorMatch = url.match(/^public\/doctors\/([^/]+)$/);
  if (doctorMatch) {
    const detail = data.doctorDetails[decodeURIComponent(doctorMatch[1])];
    return detail ? answer(config, detail) : answer(config, null, 404);
  }

  if (url === "public/events") {
    let list = data.events;
    if (params.type) list = list.filter((item) => item.type === params.type);
    if (params.status === "upcoming") {
      const now = Date.now();
      list = list.filter((item) => Date.parse(item.startAt) >= now);
    }
    if (params.q) list = list.filter((item) => matches(item.title, String(params.q)));
    return answer(config, page(list, params));
  }

  const eventMatch = url.match(/^public\/events\/([^/]+)$/);
  if (eventMatch) {
    const detail = data.eventDetails[decodeURIComponent(eventMatch[1])];
    return detail ? answer(config, detail) : answer(config, null, 404);
  }

  if (url === "public/search") {
    const query = String(params.q || "");
    const articles = data.articles.filter((item) => matches(`${item.title} ${item.titleEn}`, query)).slice(0, 12);
    const events = data.events.filter((item) => matches(item.title, query)).slice(0, 6);
    const doctors = data.doctors.filter((item) => matches(item.name, query)).slice(0, 6);
    return answer(config, {
      articles,
      events,
      doctors,
      total: articles.length + events.length + doctors.length,
    });
  }

  return answer(config, null, 404);
}

const adapter: AxiosAdapter = async (config) => route(config as InternalAxiosRequestConfig);

http.defaults.adapter = adapter;

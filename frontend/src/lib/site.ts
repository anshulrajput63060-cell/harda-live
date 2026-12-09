import { useEffect, useState } from "react";
import { getData } from "@/lib/api";
import type { SiteSettings } from "@/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "हरदा लाइव",
  siteNameEn: "Harda Live",
  tagline: "हरदा की हर खबर, सबसे पहले",
  logoUrl: null,
  faviconUrl: "/favicon.svg",
  contactEmail: "sampark@hardalive.in",
  contactPhone: "+91 75700 11223",
  address: "प्रेस कॉलोनी, हरदा, मध्य प्रदेश — 461331",
  facebookUrl: "https://facebook.com",
  twitterUrl: "https://twitter.com",
  instagramUrl: "https://instagram.com",
  youtubeUrl: "https://youtube.com",
  whatsappNumber: "917570011223",
  footerText:
    "हरदा लाइव हरदा जिले का स्वतंत्र डिजिटल समाचार मंच है — सत्यापित खबरें, बिना शोर।",
  seoTitle: "हरदा लाइव — हरदा की हर खबर, सबसे पहले",
  seoDescription:
    "हरदा जिले की ताज़ा खबरें, गतिविधियाँ, खेल और सत्यापित डॉक्टर जानकारी — हरदा लाइव पर, सबसे पहले।",
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=77.05%2C22.30%2C77.13%2C22.36&layer=mapnik&marker=22.3317%2C77.0900",
};

let cache: SiteSettings | null = null;
let pending: Promise<SiteSettings> | null = null;

export function loadSettings(): Promise<SiteSettings> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = getData<SiteSettings>("/public/settings")
      .then((settings) => {
        cache = { ...DEFAULT_SETTINGS, ...settings };
        return cache;
      })
      .catch(() => DEFAULT_SETTINGS)
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(cache ?? DEFAULT_SETTINGS);
  useEffect(() => {
    let active = true;
    loadSettings().then((value) => {
      if (active) setSettings(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return settings;
}

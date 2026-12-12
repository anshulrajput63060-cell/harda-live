import { createContext, useContext } from "react";
import { PHRASES_EN } from "@/lib/phrases";

export type Lang = "hi" | "en";

export const translations = {
  hi: {
    home: "होम",
    news: "हरदा न्यूज़",
    activities: "हरदा गतिविधियाँ",
    sports: "हरदा स्पोर्ट्स",
    doctors: "हरदा डॉक्टर",
    about: "हमारे बारे में",
    contact: "संपर्क करें",
    search: "खोजें",
    searchPlaceholder: "खबर, विषय या शहर खोजें…",
    breaking: "ब्रेकिंग न्यूज़",
    featured: "मुख्य खबरें",
    latest: "ताज़ा खबरें",
    trending: "ट्रेंडिंग",
    popular: "सबसे पढ़ी गई",
    announcements: "महत्वपूर्ण घोषणाएँ",
    categories: "जिला समाचार",
    events: "आगामी कार्यक्रम",
    sportsSection: "खेल जगत",
    healthSection: "स्वास्थ्य",
    gallery: "फोटो गैलरी",
    videos: "वीडियो न्यूज़",
    newsletter: "न्यूज़लेटर",
    newsletterText: "हरदा की ताज़ा खबरें सीधे आपके ईमेल पर।",
    subscribe: "सब्सक्राइब करें",
    emailPlaceholder: "आपका ईमेल पता",
    readMore: "पूरी खबर पढ़ें",
    allNews: "सभी खबरें",
    viewAll: "सभी देखें",
    loading: "लोड हो रहा है…",
    error: "डेटा लोड नहीं हो सका",
    retry: "दोबारा कोशिश करें",
    empty: "कोई खबर उपलब्ध नहीं है",
    noResults: "कोई परिणाम नहीं मिला",
    latestFirst: "नई पहले",
    oldestFirst: "पुरानी पहले",
    mostViewed: "सबसे ज़्यादा देखी गई",
    share: "शेयर करें",
    copyLink: "लिंक कॉपी करें",
    copied: "लिंक कॉपी हो गया",
    print: "प्रिंट करें",
    save: "सेव करें",
    saved: "सेव किया गया",
    comments: "टिप्पणियाँ",
    related: "संबंधित खबरें",
    previous: "पिछली खबर",
    next: "अगली खबर",
    author: "लेखक",
    published: "प्रकाशित",
    updated: "अपडेटेड",
    views: "व्यूज़",
    minRead: "मिनट पढ़ें",
    reportError: "गलती की शिकायत करें",
  },
  en: {
    home: "Home",
    news: "Harda News",
    activities: "Harda Activities",
    sports: "Harda Sports",
    doctors: "Harda Doctors",
    about: "About",
    contact: "Contact",
    search: "Search",
    searchPlaceholder: "Search news, topics or places…",
    breaking: "Breaking News",
    featured: "Top Stories",
    latest: "Latest News",
    trending: "Trending",
    popular: "Most Read",
    announcements: "Announcements",
    categories: "District News",
    events: "Upcoming Events",
    sportsSection: "Sports",
    healthSection: "Health",
    gallery: "Photo Gallery",
    videos: "Video News",
    newsletter: "Newsletter",
    newsletterText: "Get Harda's top stories in your inbox.",
    subscribe: "Subscribe",
    emailPlaceholder: "Your email address",
    readMore: "Read full story",
    allNews: "All news",
    viewAll: "View all",
    loading: "Loading…",
    error: "Could not load data",
    retry: "Try again",
    empty: "No stories yet",
    noResults: "No results found",
    latestFirst: "Newest first",
    oldestFirst: "Oldest first",
    mostViewed: "Most viewed",
    share: "Share",
    copyLink: "Copy link",
    copied: "Link copied",
    print: "Print",
    save: "Bookmark",
    saved: "Bookmarked",
    comments: "Comments",
    related: "Related stories",
    previous: "Previous",
    next: "Next",
    author: "Author",
    published: "Published",
    updated: "Updated",
    views: "views",
    minRead: "min read",
    reportError: "Report an error",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["hi"];

export const LanguageContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}>({ lang: "hi", setLang: () => {}, t: (key) => translations.hi[key] });

export function useLang() {
  return useContext(LanguageContext);
}

/**
 * Translates a Hindi interface string to English when the site language is English.
 * Unknown strings come back unchanged.
 */
export function useTr() {
  const { lang } = useLang();
  return (text: string) => (lang === "en" ? (PHRASES_EN[text] ?? text) : text);
}

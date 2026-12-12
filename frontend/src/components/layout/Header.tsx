import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Facebook, Instagram, Menu, Moon, Search, Sun, X, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { useLang, useTr } from "@/lib/i18n";
import { useTheme } from "@/context/providers";
import { useSiteSettings } from "@/lib/site";
import { getData } from "@/lib/api";
import type { Category } from "@/types";

const NAV_LINKS = [{ to: "/", label: "होम", end: true }];

const STATIC_LINKS = [
  { to: "/news", label: "समाचार" },
  { to: "/activities", label: "गतिविधियाँ" },
  { to: "/sports", label: "खेल" },
  { to: "/doctors", label: "डॉक्टर" },
  { to: "/about", label: "हमारे बारे में" },
  { to: "/contact", label: "संपर्क" },
];

export function Brand({ compact = false }: { compact?: boolean }) {
  const settings = useSiteSettings();
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={settings.siteName}>
      <img
        src="/images/logo.webp"
        alt=""
        width={44}
        height={44}
        className={cn("shrink-0 object-cover", compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11")}
      />
      <span className="hidden h-9 w-[3px] bg-brand sm:block" aria-hidden />
      <span className="leading-none">
        <span
          className={cn(
            "block font-serif font-extrabold tracking-tight",
            compact ? "text-lg" : "text-[22px] sm:text-[26px]",
          )}
        >
          {settings.siteName}
        </span>
        <span
          className={cn(
            "mt-1 block whitespace-nowrap font-latin text-[8.5px] font-semibold uppercase tracking-[0.26em] text-muted-foreground sm:tracking-[0.32em]",
            compact && "text-[7.5px]",
          )}
        >
          {settings.siteNameEn}
          <span className="hidden sm:inline"> · Madhya Pradesh</span>
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const settings = useSiteSettings();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useLang();
  const tr = useTr();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const navRef = useRef<HTMLElement>(null);
  const [bar, setBar] = useState({ left: 0, width: 0, visible: false });

  const moveBarTo = (element: HTMLElement | null) => {
    if (!element) return;
    // Measure the label itself, so the bar hugs the text like a news channel underline.
    const target = element.querySelector<HTMLElement>("[data-hb]") ?? element;
    setBar({ left: target.offsetLeft - 6, width: target.offsetWidth + 12, visible: true });
  };

  const activeItem = () => {
    const nav = navRef.current;
    if (!nav) return null;
    return nav.querySelector<HTMLElement>('[data-active="true"]');
  };

  useEffect(() => {
    moveBarTo(activeItem());
  }, [location.pathname, lang, categories.length]);

  useEffect(() => {
    const onResize = () => moveBarTo(activeItem());
    const timer = window.setTimeout(() => moveBarTo(activeItem()), 350);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => moveBarTo(activeItem()));
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    getData<Category[]>("/public/categories")
      .then((data) => setCategories(data.slice(0, 8)))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setQuery("");
    setMobileOpen(false);
  };

  return (
    <header className="relative z-40 bg-background">
      <div className="h-[3px] bg-brand" aria-hidden />
      {/* Utility strip */}
      <div className="hidden border-b border-border bg-foreground text-background/75 md:block">
        <div className="container-page flex h-8 items-center justify-between text-[11.5px] uppercase tracking-[0.1em]">
          <div className="flex items-center gap-3">
            <span>{formatDate(new Date().toISOString(), lang)}</span>
            <span className="h-2.5 w-px bg-background/25" />
            <span className="text-background/55">{tr("हरदा, मध्य प्रदेश")}</span>
            <span className="h-2.5 w-px bg-background/25" />
            <span className="text-background/55">{tr("स्वतंत्र स्थानीय पत्रकारिता")}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/submit-news" className="hover:text-background">
              {tr("खबर भेजें")}
            </Link>
            <Link to="/advertise" className="hover:text-background">
              {tr("विज्ञापन")}
            </Link>
            <span className="h-2.5 w-px bg-background/25" />
            <div className="flex items-center gap-2.5">
              <a href={settings.facebookUrl || "#"} aria-label="Facebook" className="hover:text-background">
                <Facebook className="h-3 w-3" />
              </a>
              <a href={settings.instagramUrl || "#"} aria-label="Instagram" className="hover:text-background">
                <Instagram className="h-3 w-3" />
              </a>
              <a href={settings.youtubeUrl || "#"} aria-label="YouTube" className="hover:text-background">
                <Youtube className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div className="border-b border-border">
        <div className="container-page flex h-[68px] items-center justify-between gap-4 md:h-[82px]">
          <Brand />

          <form onSubmit={submitSearch} className="hidden w-full max-w-[360px] items-center md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tr("खबर खोजें…")}
                aria-label={tr("खोजें")}
                className="h-10 rounded-none border-0 border-b border-border bg-transparent pl-6 pr-2 text-[15.5px] focus-visible:border-brand focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          </form>

          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon" asChild aria-label={tr("खबर खोजें")} className="md:hidden">
              <Link to="/search">
                <Search className="h-[19px] w-[19px]" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild aria-label={tr("सेव की गई खबरें")}>
              <Link to="/bookmarks">
                <Bookmark className="h-[17px] w-[17px]" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={tr(theme === "dark" ? "लाइट मोड" : "डार्क मोड")}
            >
              {theme === "dark" ? <Sun className="h-[17px] w-[17px]" /> : <Moon className="h-[17px] w-[17px]" />}
            </Button>
            <button
              onClick={() => setLang(lang === "hi" ? "en" : "hi")}
              aria-label={tr("भाषा बदलें")}
              className="ml-1 hidden border border-border px-1.5 py-1 font-latin text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:border-primary hover:text-primary sm:block"
            >
              {lang === "hi" ? "EN" : "हिं"}
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={tr("मेनू")}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Sticky navigation */}
      <div className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container-page hidden items-center justify-between lg:flex">
          <nav
            ref={navRef}
            className="relative flex items-center"
            onMouseLeave={() => moveBarTo(activeItem())}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-full bg-brand shadow-[0_0_0_1px_rgba(0,0,0,0.04)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                transform: `translateX(${bar.left}px)`,
                width: bar.width,
                opacity: bar.visible ? 1 : 0,
              }}
            />
            {[...NAV_LINKS, ...STATIC_LINKS].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={"end" in item && Boolean(item.end)}
                onMouseEnter={(event) => moveBarTo(event.currentTarget)}
                onFocus={(event) => moveBarTo(event.currentTarget)}
                className={({ isActive }) =>
                  cn(
                    "relative whitespace-nowrap px-3.5 py-4 text-[14px] font-bold uppercase tracking-[0.08em] transition-colors",
                    isActive ? "text-foreground" : "text-foreground/70 hover:text-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <span data-active={isActive ? "true" : "false"} data-hb className="block">
                    {tr(item.label)}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-5 text-[12px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
            <Link to="/sitemap" className="hover:text-primary">
              {tr("साइटमैप")}
            </Link>
            <Link to="/faq" className="hover:text-primary">
              {tr("सहायता")}
            </Link>
            <Link to="/admin/login" className="hover:text-primary">
              {tr("एडमिन")}
            </Link>
          </div>
        </div>

        {/* Mobile category rail */}
        <div className="container-page flex items-center gap-4 overflow-x-auto py-2.5 no-scrollbar lg:hidden">
          <NavLink to="/" end className="kicker whitespace-nowrap py-1 text-foreground/70">
            {tr("होम")}
          </NavLink>
          {STATIC_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap border-b-2 border-transparent pb-0.5 pt-1 text-[14px] font-semibold text-muted-foreground transition-colors",
                  isActive ? "border-brand text-foreground" : "hover:text-foreground",
                )
              }
            >
              {tr(item.label)}
            </NavLink>
          ))}
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 right-0 flex w-[86%] max-w-xs flex-col border-l border-border bg-background">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <Brand compact />
              <button onClick={() => setMobileOpen(false)} aria-label={tr("बंद करें")}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitSearch} className="border-b border-border p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("खोजें…")} className="pl-9" />
              </div>
            </form>
            <nav className="flex-1 overflow-y-auto py-2">
              {[{ to: "/", label: "होम" }, ...STATIC_LINKS].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "block border-l-2 border-transparent px-5 py-3 text-[15px] font-medium",
                      isActive ? "border-primary bg-primary-soft text-primary" : "hover:bg-muted",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <p className="px-5 pb-1 pt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {tr("श्रेणियाँ")}
              </p>
              {categories.map((category) => (
                <NavLink
                  key={category.id}
                  to={`/category/${category.slug}`}
                  className="block px-5 py-2.5 text-[14.5px] text-muted-foreground hover:text-foreground"
                >
                  {category.name}
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-border p-4 text-xs text-muted-foreground">
              <Link to="/submit-news" className="font-semibold text-primary">
                {tr("अपनी खबर भेजें →")}
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}

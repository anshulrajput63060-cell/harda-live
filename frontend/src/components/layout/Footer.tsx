import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, Phone, Send, Twitter, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSiteSettings } from "@/lib/site";
import { postData, apiMessage } from "@/lib/api";
import { toast } from "sonner";
import { useTr } from "@/lib/i18n";

const COLUMNS = [
  {
    title: "खबरें",
    links: [
      { to: "/news", label: "सभी समाचार" },
      { to: "/category/local", label: "स्थानीय" },
      { to: "/category/politics", label: "राजनीति" },
      { to: "/category/crime", label: "क्राइम" },
      { to: "/category/education", label: "शिक्षा" },
      { to: "/category/agriculture", label: "कृषि" },
    ],
  },
  {
    title: "कम्युनिटी",
    links: [
      { to: "/activities", label: "गतिविधियाँ" },
      { to: "/sports", label: "खेल" },
      { to: "/doctors", label: "डॉक्टर डायरेक्टरी" },
      { to: "/submit-news", label: "अपनी खबर भेजें" },
      { to: "/contact", label: "जन शिकायत" },
      { to: "/bookmarks", label: "सेव की गई खबरें" },
    ],
  },
  {
    title: "संस्थागत",
    links: [
      { to: "/about", label: "हमारे बारे में" },
      { to: "/advertise", label: "विज्ञापन दें" },
      { to: "/privacy", label: "प्राइवेसी पॉलिसी" },
      { to: "/terms", label: "नियम एवं शर्तें" },
      { to: "/disclaimer", label: "डिस्क्लेमर" },
      { to: "/dmca", label: "कॉपीराइट / DMCA" },
    ],
  },
];

export function Footer() {
  const tr = useTr();
  const settings = useSiteSettings();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      await postData("/public/newsletter", { email: email.trim() });
      toast.success(tr("सब्सक्रिप्शन सफल — धन्यवाद!"));
      setEmail("");
    } catch (error) {
      toast.error(apiMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="mt-16 border-t-[3px] border-brand bg-[#0d0f12] text-white/60">
      <div className="border-b border-white/10">
        <div className="container-page flex flex-col gap-5 py-7 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-serif text-[19px] font-semibold text-white">{tr("मॉर्निंग ब्रीफ़")}</p>
            <p className="mt-1 text-[14.5px] text-white/50">
              {tr("हर सुबह हरदा की बड़ी खबरें — सीधे आपके इनबॉक्स में, कोई शोर नहीं।")}
            </p>
          </div>
          <form onSubmit={subscribe} className="flex w-full max-w-md gap-2">
            <Input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={tr("आपका ईमेल पता")}
              aria-label={tr("ईमेल पता")}
              className="rounded-none border-white/15 bg-white/5 text-white placeholder:text-white/35 focus-visible:border-white/40 focus-visible:ring-white/20"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex shrink-0 items-center gap-2 bg-brand px-4 text-[12px] font-bold uppercase tracking-[0.1em] text-brand-foreground transition-colors hover:bg-brand/90 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {busy ? tr("भेज रहे…") : tr("सब्सक्राइब")}
            </button>
          </form>
        </div>
      </div>

      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-[3px] bg-brand" aria-hidden />
            <span className="leading-none">
              <span className="block font-serif text-[22px] font-extrabold tracking-tight text-white">
                {settings.siteName}
              </span>
              <span className="mt-1 block font-latin text-[8.5px] font-semibold uppercase tracking-[0.3em] text-white/40">
                {settings.siteNameEn} · Madhya Pradesh
              </span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-white/50">{settings.footerText}</p>
          <ul className="mt-5 space-y-2.5 text-[14.5px] text-white/55">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              {settings.address}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-brand" />
              <a href={`tel:${settings.contactPhone}`} className="hover:text-white">
                {settings.contactPhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-3.5 w-3.5 shrink-0 text-brand" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                {settings.contactEmail}
              </a>
            </li>
          </ul>
          <div className="mt-5 flex gap-2">
            {[
              { href: settings.facebookUrl, icon: Facebook, label: "Facebook" },
              { href: settings.twitterUrl, icon: Twitter, label: "Twitter" },
              { href: settings.instagramUrl, icon: Instagram, label: "Instagram" },
              { href: settings.youtubeUrl, icon: Youtube, label: "YouTube" },
            ].map(({ href, icon: Icon, label }) => (
              <a
                key={label}
                href={href || "#"}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="border border-white/15 p-2 text-white/60 transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground"
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h3 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-white/35">
              {tr(column.title)}
            </h3>
            <ul className="mt-4 space-y-3 text-[14.5px]">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-white/60 transition-colors hover:text-brand">
                    {tr(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-[12.5px] text-white/35 md:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. {tr("सर्वाधिकार सुरक्षित।")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link to="/privacy" className="hover:text-white/70">
              {tr("प्राइवेसी")}
            </Link>
            <Link to="/terms" className="hover:text-white/70">
              {tr("शर्तें")}
            </Link>
            <Link to="/disclaimer" className="hover:text-white/70">
              {tr("डिस्क्लेमर")}
            </Link>
            <Link to="/sitemap" className="hover:text-white/70">
              {tr("साइटमैप")}
            </Link>
            <span className="tracking-[0.14em]">{tr("हरदा · म.प्र.")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

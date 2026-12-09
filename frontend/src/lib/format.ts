const HI_MONTHS = [
  "जनवरी",
  "फरवरी",
  "मार्च",
  "अप्रैल",
  "मई",
  "जून",
  "जुलाई",
  "अगस्त",
  "सितंबर",
  "अक्टूबर",
  "नवंबर",
  "दिसंबर",
];

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const HI_DAYS = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

export function formatDate(value?: string | null, lang: "hi" | "en" = "hi") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  if (lang === "en") {
    return `${date.getDate()} ${EN_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }
  return `${date.getDate()} ${HI_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateTime(value?: string | null, lang: "hi" | "en" = "hi") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatDate(value, lang)}, ${time}`;
}

export function formatDay(value?: string | null, lang: "hi" | "en" = "hi") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  if (lang === "en") {
    return date.toLocaleDateString("en-IN", { weekday: "long" });
  }
  return HI_DAYS[date.getDay()];
}

export function timeAgo(value?: string | null, lang: "hi" | "en" = "hi") {
  if (!value) return "";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  if (Number.isNaN(date.getTime())) return "";
  const mins = Math.max(1, Math.round(diff / 60000));
  if (mins < 60) return lang === "hi" ? `${mins} मिनट पहले` : `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return lang === "hi" ? `${hours} घंटे पहले` : `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return lang === "hi" ? `${days} दिन पहले` : `${days} d ago`;
  return formatDate(value, lang);
}

export function formatNumber(value?: number | null) {
  if (value == null) return "0";
  if (value >= 100000) return `${(value / 100000).toFixed(1)} लाख`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)} हज़ार`;
  return String(value);
}

export function formatTime(value?: string | null) {
  if (!value) return "";
  if (value.includes("T")) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    }
  }
  return value;
}

export function formatEventRange(startAt: string, endAt?: string | null, lang: "hi" | "en" = "hi") {
  const start = formatDate(startAt, lang);
  if (!endAt) return start;
  const end = formatDate(endAt, lang);
  return start === end ? start : `${start} – ${end}`;
}

export function readingTimeOf(content: string) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

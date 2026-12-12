import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Megaphone, Newspaper, Plus, X } from "lucide-react";
import { useTr } from "@/lib/i18n";

const ACTIONS = [
  {
    to: "/submit-news",
    label: "खबर भेजें",
    hint: "स्थानीय खबर, सूचना या शिकायत",
    icon: Newspaper,
  },
  {
    to: "/advertise",
    label: "विज्ञापन / प्रचार",
    hint: "दुकान, ऑफर या कार्यक्रम का प्रचार",
    icon: Megaphone,
  },
];

export function FloatingActionWheel() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const tr = useTr();
  const { pathname } = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  if (hidden) return null;

  return (
    <div
      ref={wrapRef}
      className="fixed bottom-[86px] right-4 z-40 flex flex-col items-end gap-3 print:hidden lg:bottom-7 lg:right-6"
    >
      {open ? (
        <div className="w-[248px] border border-border bg-background shadow-xl">
          <p className="border-b border-border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {tr("क्या जोड़ना है?")}
          </p>
          <ul className="divide-y divide-border">
            {ACTIONS.map(({ to, label, hint, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-muted/60"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-brand text-brand-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold leading-tight">{tr(label)}</span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">
                      {tr(hint)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={tr(open ? "मेन्यू बंद करें" : "कुछ जोड़ें")}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-lg ring-2 ring-background transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className={`h-6 w-6 transition-transform ${open ? "rotate-45" : ""}`} />
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setOpen(false);
            setHidden(true);
          }}
          aria-label={tr("यह बटन हटाएँ")}
          className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow hover:text-foreground"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

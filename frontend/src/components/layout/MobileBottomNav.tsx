import { Home, Newspaper, CalendarDays, Stethoscope, Search } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/i18n";

const ITEMS = [
  { to: "/", label: "होम", icon: Home, end: true },
  { to: "/news", label: "खबरें", icon: Newspaper },
  { to: "/activities", label: "इवेंट्स", icon: CalendarDays },
  { to: "/doctors", label: "डॉक्टर", icon: Stethoscope },
  { to: "/search", label: "खोज", icon: Search },
];

export function MobileBottomNav() {
  const navigate = useNavigate();
  const tr = useTr();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <div className="grid grid-cols-5">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={(event) => {
              if (to === "/search") {
                event.preventDefault();
                navigate("/search");
              }
            }}
            className={({ isActive }) =>
              cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[11.5px] font-semibold text-muted-foreground",
                isActive && "text-primary",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "absolute inset-x-4 top-0 h-[2px] bg-transparent",
                    isActive && "bg-primary",
                  )}
                />
                <Icon className="h-[21px] w-[21px]" />
                {tr(label)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

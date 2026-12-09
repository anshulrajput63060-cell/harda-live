import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ExternalLink,
  FileText,
  FolderTree,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Menu,
  Settings,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/auth";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/lib/site";

const NAV = [
  { to: "/admin", label: "डैशबोर्ड", icon: LayoutDashboard, end: true },
  { to: "/admin/articles", label: "समाचार", icon: FileText },
  { to: "/admin/categories", label: "श्रेणियाँ", icon: FolderTree },
  { to: "/admin/media", label: "मीडिया लाइब्रेरी", icon: ImageIcon },
  { to: "/admin/doctors", label: "डॉक्टर", icon: Stethoscope },
  { to: "/admin/events", label: "कार्यक्रम", icon: CalendarDays },
  { to: "/admin/ads", label: "विज्ञापन", icon: Megaphone },
  { to: "/admin/enquiries", label: "पूछताछ एवं सबमिशन", icon: MessageSquare },
  { to: "/admin/comments", label: "टिप्पणी मॉडरेशन", icon: MessageSquare },
];

const ADMIN_NAV = [
  { to: "/admin/users", label: "उपयोगकर्ता", icon: Users },
  { to: "/admin/settings", label: "वेबसाइट सेटिंग्स", icon: Settings },
];

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "सुपर एडमिन",
  ADMIN: "एडमिन",
  EDITOR: "एडिटर",
  REPORTER: "रिपोर्टर",
  CONTRIBUTOR: "कंट्रीब्यूटर",
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const settings = useSiteSettings();
  const [open, setOpen] = useState(false);

  const links: { to: string; label: string; icon: React.ElementType; end?: boolean }[] = [
    ...NAV,
    ...(user && ["ADMIN", "SUPER_ADMIN"].includes(user.role) ? ADMIN_NAV : []),
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="grid h-8 w-8 place-items-center bg-brand font-serif text-sm font-bold text-brand-foreground">
          ह
        </span>
        <div>
          <p className="font-serif text-[13px] font-bold leading-tight">{settings.siteName}</p>
          <p className="font-latin text-[8.5px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin Console</p>
        </div>
        <button className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="बंद करें">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 border-l-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActive && "border-primary bg-primary-soft font-semibold text-primary hover:bg-primary-soft hover:text-primary",
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-[3px] px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ExternalLink className="h-3.5 w-3.5" /> वेबसाइट देखें
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-background lg:block">
        {sidebar}
      </aside>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-background">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="मेनू">
            <Menu className="h-5 w-5" />
          </Button>
          <Link to="/admin" className="flex items-center gap-2 text-sm font-semibold lg:hidden">
            <Home className="h-4 w-4" /> डैशबोर्ड
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user?.name}</p>
              <p className="text-[11px] text-muted-foreground">{user ? ROLE_LABEL[user.role] || user.role : ""}</p>
            </div>
            <Badge variant="secondary" className="rounded-full px-2">
              {user?.name?.charAt(0) || "A"}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                navigate("/admin/login", { replace: true });
              }}
            >
              <LogOut /> लॉगआउट
            </Button>
          </div>
        </header>
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

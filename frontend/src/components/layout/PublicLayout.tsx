import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { BreakingTicker } from "@/components/layout/BreakingTicker";
import { FloatingActionWheel } from "@/components/layout/FloatingActionWheel";
import { getData } from "@/lib/api";
import type { Article } from "@/types";

export function PublicLayout() {
  const { pathname } = useLocation();
  const [breaking, setBreaking] = useState<Article[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    getData<Article[]>("/public/articles/breaking", { limit: 6 })
      .then(setBreaking)
      .catch(() => setBreaking([]));
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <BreakingTicker items={breaking} />
      <main className="flex-1 pb-20 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <FloatingActionWheel />
    </div>
  );
}

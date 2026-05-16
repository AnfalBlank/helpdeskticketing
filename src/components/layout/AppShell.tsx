"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import BottomNav from "./BottomNav";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Public/standalone routes (no chrome)
  const isStandalone = pathname?.startsWith("/rating/");

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when drawer open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar (always visible md+) */}
      <Sidebar />

      {/* Mobile drawer + overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fade-enter absolute inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <div className="drawer-enter absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-xl">
            <Sidebar mobile onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="md:pl-64">
        <TopBar onOpenMenu={() => setDrawerOpen(true)} />

        <main className="px-4 pt-4 pb-safe md:px-8 md:pt-6">{children}</main>
      </div>

      {/* Mobile bottom navigation */}
      <BottomNav />
    </div>
  );
}

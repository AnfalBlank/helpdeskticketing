"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  TicketCheck,
  ClipboardList,
  CalendarDays,
  Users,
  Star,
  BarChart3,
  Settings,
  Headset,
  MessageSquare,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tickets", label: "Tickets", icon: TicketCheck },
  { href: "/spk", label: "Work Orders", icon: ClipboardList },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/technicians", label: "Technicians", icon: Users },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/reviews", label: "Reviews", icon: Star },
  { href: "/analytics", label: "Analytics", icon: BarChart3 }
];

export default function Sidebar({
  mobile = false,
  onNavigate
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const [unread, setUnread] = useState(0);
  const [me, setMe] = useState<{ name: string; email: string | null; avatar: string | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const r = await fetch("/api/chat/me", { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        if (cancelled) return;
        setUnread(Number(j?.data?.unread ?? 0));
        setMe(j?.data?.user ?? null);
      } catch {
        // ignore
      }
    }
    load();
    const id = setInterval(load, 8000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pathname]);

  return (
    <aside
      className={cn(
        "z-30 flex h-full w-64 flex-col border-r border-slate-200 bg-white",
        mobile
          ? "relative"
          : "fixed inset-y-0 left-0 hidden md:flex"
      )}
    >
      <div className="flex h-16 items-center justify-between gap-2 px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-bar text-white shadow-sm">
            <Headset className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">FieldOps</p>
            <p className="text-xs text-slate-500 leading-tight">
              Field Service Platform
            </p>
          </div>
        </Link>

        {mobile && (
          <button
            onClick={onNavigate}
            aria-label="Tutup menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const badge =
            item.href === "/chat" && unread > 0
              ? unread > 99
                ? "99+"
                : String(unread)
              : null;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  active ? "text-brand-600" : "text-slate-400"
                )}
              />
              <span className="flex-1">{item.label}</span>
              {badge && (
                <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <Link
          href="/settings"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
            isActive("/settings")
              ? "bg-brand-50 text-brand-700"
              : "text-slate-600 hover:bg-slate-50"
          )}
        >
          <Settings
            className={cn(
              "h-5 w-5",
              isActive("/settings") ? "text-brand-600" : "text-slate-400"
            )}
          />
          Settings
        </Link>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          {me?.avatar ? (
            <img
              src={me.avatar}
              alt={`Avatar ${me.name}`}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <span className="text-xs font-semibold">
                {(me?.name ?? "A").slice(0, 1).toUpperCase()}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {me?.name ?? "Admin Dispatcher"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {me?.email ?? "admin@fieldops.io"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

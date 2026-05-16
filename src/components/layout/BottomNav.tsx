"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Home,
  TicketCheck,
  Plus,
  CalendarDays,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";

const left = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tickets", label: "Tickets", icon: TicketCheck }
];
const right = [
  { href: "/calendar", label: "Schedule", icon: CalendarDays },
  { href: "/chat", label: "Chat", icon: MessageSquare, badgeKey: "chat" as const }
];

export default function BottomNav() {
  const pathname = usePathname() ?? "/";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const r = await fetch("/api/chat/me", { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        if (!cancelled) setUnread(Number(j?.data?.unread ?? 0));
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
    <nav
      className="fixed inset-x-0 bottom-0 z-30 md:hidden"
      style={{
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.5rem)"
      }}
      aria-label="Mobile primary"
    >
      <div className="pointer-events-none mx-auto max-w-md px-3">
        <div className="pointer-events-auto relative rounded-3xl border border-slate-200 bg-white/95 px-2 py-2 shadow-soft backdrop-blur">
          <ul className="grid grid-cols-5 items-end">
            {left.map((it) => (
              <NavBtn
                key={it.href}
                href={it.href}
                label={it.label}
                Icon={it.icon}
                active={isActive(it.href)}
              />
            ))}

            <li className="relative -mt-9 flex items-center justify-center">
              <Link
                href="/tickets/new"
                aria-label="Buat ticket baru"
                className={cn(
                  "relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg brand-bar nav-glow ring-4 ring-white transition active:scale-95",
                  isActive("/tickets/new") && "ring-brand-100"
                )}
              >
                <Plus className="h-6 w-6" />
              </Link>
            </li>

            {right.map((it) => (
              <NavBtn
                key={it.href}
                href={it.href}
                label={it.label}
                Icon={it.icon}
                active={isActive(it.href)}
                badge={
                  "badgeKey" in it && it.badgeKey === "chat" && unread > 0
                    ? unread > 99
                      ? "99+"
                      : String(unread)
                    : null
                }
              />
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

function NavBtn({
  href,
  label,
  Icon,
  active,
  badge
}: {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  badge?: string | null;
}) {
  return (
    <li className="flex justify-center">
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-medium transition",
          active ? "text-brand-700" : "text-slate-500"
        )}
      >
        <span
          className={cn(
            "relative flex h-9 w-9 items-center justify-center rounded-2xl transition",
            active ? "bg-brand-50" : "bg-transparent"
          )}
        >
          <Icon
            className={cn(
              "h-5 w-5",
              active ? "text-brand-600" : "text-slate-500"
            )}
          />
          {badge && (
            <span className="absolute -right-1 -top-1 flex min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
              {badge}
            </span>
          )}
        </span>
        <span className="leading-none">{label}</span>
      </Link>
    </li>
  );
}

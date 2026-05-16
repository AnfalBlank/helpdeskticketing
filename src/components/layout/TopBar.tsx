"use client";

import { Bell, Search, Plus, Menu, X, MessageSquare, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type Me = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  avatar: string | null;
};

type SimpleUser = Me;

const titleMap: Record<string, string> = {
  "/": "Dashboard",
  "/tickets": "Tickets",
  "/tickets/new": "Buat Ticket",
  "/spk": "Work Orders",
  "/calendar": "Schedule",
  "/technicians": "Technicians",
  "/reviews": "Reviews",
  "/analytics": "Analytics",
  "/settings": "Settings"
};

type SearchResult = {
  tickets: Array<{ id: string; title: string; code: string; customer: string }>;
  technicians: Array<{ id: string; name: string; role: string }>;
};

export default function TopBar({
  onOpenMenu
}: {
  onOpenMenu?: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [showSearch, setShowSearch] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult>({
    tickets: [],
    technicians: []
  });
  const [searching, setSearching] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [unread, setUnread] = useState(0);
  const [users, setUsers] = useState<SimpleUser[]>([]);

  // Fetch identity & unread
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const r = await fetch("/api/chat/me", { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        if (cancelled) return;
        setMe(j?.data?.user ?? null);
        setUnread(Number(j?.data?.unread ?? 0));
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

  // Lazy-load user list when menu opens
  useEffect(() => {
    if (!userMenuOpen || users.length > 0) return;
    fetch("/api/chat/users")
      .then((r) => r.json())
      .then((j) => {
        const list = (j?.data ?? []) as SimpleUser[];
        const current = j?.currentUser as SimpleUser | undefined;
        setUsers(current ? [current, ...list] : list);
      })
      .catch(() => {});
  }, [userMenuOpen, users.length]);

  async function switchTo(userId: string) {
    setUserMenuOpen(false);
    await fetch("/api/chat/me", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId })
    });
    router.refresh();
  }

  const title = useMemo(() => {
    if (titleMap[pathname]) return titleMap[pathname];
    if (pathname.startsWith("/tickets/")) return "Detail Ticket";
    if (pathname.startsWith("/technicians/")) return "Profil Teknisi";
    return "FieldOps";
  }, [pathname]);

  // Close popovers on route change
  useEffect(() => {
    setShowSearch(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
    setQ("");
  }, [pathname]);

  // Debounced search
  useEffect(() => {
    if (!q.trim()) {
      setResults({ tickets: [], technicians: [] });
      return;
    }
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(
          `/api/search?q=${encodeURIComponent(q)}`,
          { signal: ctrl.signal }
        );
        if (r.ok) setResults(await r.json());
      } catch {
        // ignore aborted
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q]);

  const flatResults = useMemo(() => {
    return [
      ...results.tickets.map((t) => ({
        href: `/tickets/${t.id}`,
        label: t.title,
        sub: `${t.code} · ${t.customer}`
      })),
      ...results.technicians.map((t) => ({
        href: `/technicians/${t.id}`,
        label: t.name,
        sub: t.role
      }))
    ];
  }, [results]);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-4 md:px-8">
        <button
          onClick={onOpenMenu}
          aria-label="Buka menu"
          className="-ml-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center md:hidden">
          <p className="truncate text-base font-semibold">{title}</p>
        </div>

        {/* Desktop search */}
        <div className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari ticket, customer, teknisi..."
            className="h-10 w-full max-w-md rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
          {q && (
            <SearchResults
              results={flatResults}
              loading={searching}
              onClose={() => setQ("")}
              className="left-0 top-12 max-w-md"
            />
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => setShowSearch((s) => !s)}
            aria-label="Cari"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {showSearch ? (
              <X className="h-5 w-5" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </button>

          <Link
            href="/chat"
            aria-label="Chat"
            className="relative hidden rounded-xl border border-slate-200 bg-white p-2 hover:bg-slate-50 md:inline-flex"
          >
            <MessageSquare className="h-5 w-5 text-slate-600" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </Link>

          <Link
            href="/tickets/new"
            className="hidden items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New Ticket
          </Link>

          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifikasi"
              className="relative rounded-xl border border-slate-200 bg-white p-2 hover:bg-slate-50"
            >
              <Bell className="h-5 w-5 text-slate-600" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>
            {notifOpen && <NotifPanel onClose={() => setNotifOpen(false)} />}
          </div>

          {/* User switcher */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen((o) => !o)}
              aria-label="Switch user"
              className="ml-1 flex items-center gap-1 rounded-full border border-slate-200 bg-white p-0.5 pl-0.5 pr-1.5 hover:bg-slate-50"
            >
              {me?.avatar ? (
                <img
                  src={me.avatar}
                  alt={`Avatar ${me.name}`}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span className="text-xs font-semibold">
                    {(me?.name ?? "A").slice(0, 1).toUpperCase()}
                  </span>
                </div>
              )}
              <ChevronDown className="hidden h-3 w-3 text-slate-500 sm:block" />
            </button>
            {userMenuOpen && (
              <UserMenu
                me={me}
                users={users}
                onClose={() => setUserMenuOpen(false)}
                onSwitch={switchTo}
              />
            )}
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="border-t border-slate-100 bg-white px-4 pb-3 pt-2 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              placeholder="Cari ticket, customer, teknisi..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
            />
            {q && (
              <SearchResults
                results={flatResults}
                loading={searching}
                onClose={() => {
                  setQ("");
                  setShowSearch(false);
                }}
                className="left-0 right-0 top-12"
              />
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function SearchResults({
  results,
  onClose,
  loading,
  className
}: {
  results: Array<{ href: string; label: string; sub: string }>;
  onClose: () => void;
  loading: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "fade-enter absolute z-30 max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-lg",
        className
      )}
    >
      {loading ? (
        <p className="px-3 py-4 text-center text-xs text-slate-500">
          Mencari...
        </p>
      ) : results.length === 0 ? (
        <p className="px-3 py-4 text-center text-xs text-slate-500">
          Tidak ada hasil ditemukan
        </p>
      ) : (
        <ul className="space-y-1">
          {results.map((r) => (
            <li key={r.href}>
              <Link
                href={r.href}
                onClick={onClose}
                className="block rounded-xl px-3 py-2 hover:bg-slate-50"
              >
                <p className="truncate text-sm font-medium">{r.label}</p>
                <p className="truncate text-xs text-slate-500">{r.sub}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NotifPanel({ onClose }: { onClose: () => void }) {
  const items = [
    {
      title: "SLA AI Alert",
      body: "Ada ticket yang berisiko terlewat SLA dalam waktu dekat",
      tone: "rose"
    },
    {
      title: "Rating Baru",
      body: "Rating customer baru masuk untuk teknisi Anda",
      tone: "emerald"
    },
    {
      title: "SPK Selesai",
      body: "Beberapa SPK telah ditutup oleh teknisi",
      tone: "blue"
    }
  ] as const;
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} aria-hidden />
      <div className="fade-enter absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-sm font-semibold">Notifikasi</p>
          <button className="text-xs text-brand-600 hover:underline">
            Tandai semua dibaca
          </button>
        </div>
        <ul className="space-y-1">
          {items.map((n, i) => (
            <li
              key={i}
              className="rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
            >
              <div className="flex items-start gap-2">
                <span
                  className={cn(
                    "mt-1 h-2 w-2 shrink-0 rounded-full",
                    n.tone === "rose" && "bg-rose-500",
                    n.tone === "emerald" && "bg-emerald-500",
                    n.tone === "blue" && "bg-brand-500"
                  )}
                />
                <div>
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-slate-500">{n.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}


function UserMenu({
  me,
  users,
  onClose,
  onSwitch
}: {
  me: SimpleUser | null;
  users: SimpleUser[];
  onClose: () => void;
  onSwitch: (id: string) => void;
}) {
  const others = users.filter((u) => u.id !== me?.id);
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} aria-hidden />
      <div className="fade-enter absolute right-0 top-12 z-40 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
        <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Login sebagai (demo)
        </p>
        {me && (
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-brand-50 p-2">
            {me.avatar && (
              <img
                src={me.avatar}
                alt={`Avatar ${me.name}`}
                className="h-8 w-8 rounded-full object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{me.name}</p>
              <p className="truncate text-xs text-slate-500">
                {me.role}
              </p>
            </div>
          </div>
        )}
        <p className="mt-3 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Switch user
        </p>
        <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
          {others.length === 0 && (
            <li className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Memuat...
            </li>
          )}
          {others.map((u) => (
            <li key={u.id}>
              <button
                onClick={() => onSwitch(u.id)}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-100 p-2 text-left transition hover:border-brand-200 hover:bg-brand-50/40"
              >
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={`Avatar ${u.name}`}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <span className="text-xs font-semibold">
                      {u.name.slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.role}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

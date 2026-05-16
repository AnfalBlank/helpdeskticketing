"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Inbox } from "lucide-react";
import TicketCard from "@/components/tickets/TicketCard";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/lib/types";

const filters = [
  { key: "all", label: "Semua" },
  { key: "Open", label: "Open" },
  { key: "In Progress", label: "Progress" },
  { key: "Onsite", label: "Onsite" },
  { key: "Resolved", label: "Resolved" },
  { key: "Overdue", label: "Overdue" },
  { key: "Closed", label: "Closed" }
];

export default function TicketsClient({
  initialTickets,
  counts,
  initialStatus,
  initialQ
}: {
  initialTickets: Ticket[];
  counts: Record<string, number>;
  initialStatus: string;
  initialQ: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filter, setFilter] = useState(initialStatus);
  const [q, setQ] = useState(initialQ);

  // Optimistic client-side filter while transitioning
  const visible = useMemo(() => {
    return initialTickets.filter((t) => {
      const okStatus = filter === "all" || t.status === filter;
      const okQ =
        !q ||
        t.title.toLowerCase().includes(q.toLowerCase()) ||
        t.code.toLowerCase().includes(q.toLowerCase()) ||
        t.customer.toLowerCase().includes(q.toLowerCase());
      return okStatus && okQ;
    });
  }, [initialTickets, filter, q]);

  function applyFilters(nextFilter: string, nextQ: string) {
    const params = new URLSearchParams();
    if (nextFilter !== "all") params.set("status", nextFilter);
    if (nextQ) params.set("q", nextQ);
    startTransition(() => {
      router.replace(`/tickets${params.size ? `?${params}` : ""}`);
    });
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              applyFilters(filter, e.target.value);
            }}
            placeholder="Cari ticket, kode, customer..."
            className="input pl-9"
          />
        </div>
        <button className="btn-secondary h-11 shrink-0">
          <SlidersHorizontal className="h-4 w-4" />
          Filter
        </button>
      </div>

      <div className="-mx-4 mt-4 overflow-x-auto px-4 no-scrollbar md:mx-0 md:px-0">
        <div className="flex gap-2">
          {filters.map((f) => {
            const active = filter === f.key;
            const count = counts[f.key];
            return (
              <button
                key={f.key}
                onClick={() => {
                  setFilter(f.key);
                  applyFilters(f.key, q);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  active
                    ? "border-brand-600 bg-brand-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {f.label}
                {count !== undefined && (
                  <span
                    className={cn(
                      "ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      active ? "bg-white/20" : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {pending && (
        <div className="mt-4 text-xs text-slate-500">Memuat...</div>
      )}

      {visible.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((t) => (
            <TicketCard key={t.id} ticket={t} />
          ))}
        </div>
      ) : (
        <div className="mt-4 card flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-medium">Tidak ada ticket</p>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah filter atau kata kunci pencarian.
          </p>
          {(filter !== "all" || q) && (
            <button
              onClick={() => {
                setFilter("all");
                setQ("");
                applyFilters("all", "");
              }}
              className="mt-4 text-xs font-medium text-brand-600 hover:underline"
            >
              Reset filter
            </button>
          )}
        </div>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, MapPin, Clock, Search } from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";
import type { SPK, SPKStatus } from "@/lib/types";
import { updateSPKStatusAction } from "@/app/actions";

const STATUSES: SPKStatus[] = [
  "Scheduled",
  "On The Way",
  "Onsite",
  "Completed",
  "Cancelled"
];

export default function SPKClient({ spks }: { spks: SPK[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | SPKStatus>("all");
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return spks.filter((s) => {
      const okQ =
        !q ||
        s.spkNumber.toLowerCase().includes(q.toLowerCase()) ||
        (s.customer ?? "").toLowerCase().includes(q.toLowerCase()) ||
        (s.ticketTitle ?? "").toLowerCase().includes(q.toLowerCase());
      const okF = filter === "all" || s.status === filter;
      return okQ && okF;
    });
  }, [spks, q, filter]);

  function changeStatus(id: string, status: SPKStatus) {
    startTransition(async () => {
      await updateSPKStatusAction(id, status);
      router.refresh();
    });
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nomor SPK, customer, ticket..."
            className="input pl-9"
          />
        </div>
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setFilter("all")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                filter === "all"
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              Semua
            </button>
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  filter === s
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => {
          const tone =
            s.status === "Completed"
              ? "status-resolved"
              : s.status === "Onsite"
              ? "status-onsite"
              : s.status === "On The Way"
              ? "status-progress"
              : s.status === "Cancelled"
              ? "status-closed"
              : "status-open";

          return (
            <div key={s.id} className="card group p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <span className={cn("badge", tone)}>{s.status}</span>
              </div>
              <p className="mt-3 text-sm font-semibold">{s.spkNumber}</p>
              {s.ticketTitle && (
                <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                  {s.ticketTitle}
                </p>
              )}

              <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                {s.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{s.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {formatDateTime(s.start)} — {formatDateTime(s.end)}
                  </span>
                </div>
              </div>

              {s.technicianName && (
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                  {s.technicianAvatar && (
                    <img
                      src={s.technicianAvatar}
                      alt={`Avatar ${s.technicianName}`}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  )}
                  <p className="text-xs font-medium">{s.technicianName}</p>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <select
                  value={s.status}
                  onChange={(e) =>
                    changeStatus(s.id, e.target.value as SPKStatus)
                  }
                  disabled={pending}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs hover:bg-slate-50 disabled:opacity-50"
                >
                  {STATUSES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <Link
                  href={`/tickets/${s.ticketId}`}
                  className="text-xs font-medium text-brand-600 hover:underline"
                >
                  Buka ticket →
                </Link>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="card col-span-full flex flex-col items-center justify-center p-10 text-center">
            <p className="text-sm font-medium">Tidak ada SPK</p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah filter atau kata kunci.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

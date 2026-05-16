"use client";

import { useMemo, useState } from "react";
import Rating from "@/components/ui/Rating";
import { cn, formatDateTime } from "@/lib/utils";
import { Heart, MessageCircle, Search } from "lucide-react";
import type { Review } from "@/lib/types";

export default function ReviewsClient({ reviews }: { reviews: Review[] }) {
  const [filter, setFilter] = useState<"all" | "5" | "4" | "low">("all");
  const [q, setQ] = useState("");

  const avg =
    reviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(reviews.length, 1);

  const distribution = useMemo(() => {
    const dist = [5, 4, 3, 2, 1].map((n) => ({
      n,
      count: reviews.filter((r) => r.rating === n).length
    }));
    const max = Math.max(...dist.map((d) => d.count), 1);
    return dist.map((d) => ({ ...d, pct: (d.count / max) * 100 }));
  }, [reviews]);

  const positivePct = useMemo(() => {
    if (reviews.length === 0) return 0;
    const positive = reviews.filter((r) => r.rating >= 4).length;
    return Math.round((positive / reviews.length) * 100);
  }, [reviews]);

  const filtered = reviews.filter((r) => {
    const okQ =
      !q ||
      r.customer.toLowerCase().includes(q.toLowerCase()) ||
      (r.comment ?? "").toLowerCase().includes(q.toLowerCase());
    const okF =
      filter === "all" ||
      (filter === "5" && r.rating === 5) ||
      (filter === "4" && r.rating === 4) ||
      (filter === "low" && r.rating <= 3);
    return okQ && okF;
  });

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs text-slate-500">Average Rating</p>
          <div className="mt-1 flex items-end gap-2">
            <p className="text-3xl font-bold">
              {reviews.length > 0 ? avg.toFixed(1) : "-"}
            </p>
            <Rating value={avg} size={18} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            dari {reviews.length} review
          </p>

          <div className="mt-4 space-y-1.5">
            {distribution.map((d) => (
              <div key={d.n} className="flex items-center gap-2 text-xs">
                <span className="w-3 text-right font-medium">{d.n}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
                <span className="w-6 text-right text-slate-500">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">Positive Sentiment</p>
            <Heart className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-1 text-3xl font-bold">{positivePct}%</p>
          <p className="text-xs text-slate-500">Rating ≥ 4 ⭐</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${positivePct}%` }}
            />
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">Total Komentar</p>
            <MessageCircle className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-1 text-3xl font-bold">{reviews.length}</p>
          <p className="text-xs text-slate-500">Sepanjang waktu</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari review atau customer..."
            className="input pl-9"
          />
        </div>
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {[
              { k: "all", l: "Semua" },
              { k: "5", l: "5 ⭐" },
              { k: "4", l: "4 ⭐" },
              { k: "low", l: "≤3 ⭐" }
            ].map((f) => (
              <button
                key={f.k}
                onClick={() => setFilter(f.k as typeof filter)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  filter === f.k
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {filtered.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold">{r.customer}</p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(r.createdAt)}
                </p>
              </div>
              <Rating value={r.rating} size={14} />
            </div>
            {r.comment && (
              <p className="mt-3 text-sm text-slate-600">“{r.comment}”</p>
            )}
            {r.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.tags.map((tg) => (
                  <span
                    key={tg}
                    className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-medium text-brand-700"
                  >
                    {tg}
                  </span>
                ))}
              </div>
            )}
            {r.technicianName && (
              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                {r.technicianAvatar && (
                  <img
                    src={r.technicianAvatar}
                    alt={`Avatar ${r.technicianName}`}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                )}
                <p className="text-xs">
                  untuk{" "}
                  <span className="font-semibold">{r.technicianName}</span>
                </p>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="card col-span-full flex flex-col items-center justify-center p-10 text-center">
            <p className="text-sm font-medium">Tidak ada review</p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah filter atau kata kunci.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

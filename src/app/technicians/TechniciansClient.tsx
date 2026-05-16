"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Search, Star, Trophy } from "lucide-react";
import Rating from "@/components/ui/Rating";
import { cn } from "@/lib/utils";
import type { Technician } from "@/lib/types";
import { createTechnicianAction } from "@/app/actions";

export default function TechniciansClient({
  technicians
}: {
  technicians: Technician[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "available" | "busy">("all");
  const [showCreate, setShowCreate] = useState(false);

  const sorted = useMemo(
    () => [...technicians].sort((a, b) => b.finalScore - a.finalScore),
    [technicians]
  );

  const filtered = sorted.filter((t) => {
    const okQ =
      !q ||
      t.name.toLowerCase().includes(q.toLowerCase()) ||
      (t.region ?? "").toLowerCase().includes(q.toLowerCase()) ||
      t.skills.some((s) => s.toLowerCase().includes(q.toLowerCase()));
    const okS =
      status === "all" ||
      (status === "available" ? t.available : !t.available);
    return okQ && okS;
  });

  return (
    <>
      <div className="card overflow-hidden">
        <div className="brand-bar h-1" />
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-sm font-semibold">Leaderboard Bulan Ini</h3>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Tambah Teknisi</span>
              <span className="sm:hidden">Baru</span>
            </button>
          </div>
          {sorted.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
              Belum ada teknisi. Tambahkan dengan tombol di atas.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {sorted.slice(0, 3).map((t, i) => (
                <Link
                  key={t.id}
                  href={`/technicians/${t.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <div className="relative">
                    {t.avatar && (
                      <img
                        src={t.avatar}
                        alt={`Avatar ${t.name}`}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    )}
                    <span
                      className={cn(
                        "absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white shadow",
                        i === 0
                          ? "bg-amber-400"
                          : i === 1
                          ? "bg-slate-400"
                          : "bg-orange-400"
                      )}
                    >
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.name}</p>
                    <p className="truncate text-xs text-slate-500">{t.role}</p>
                    <Rating value={t.rating} size={12} />
                  </div>
                  <span className="text-lg font-bold text-brand-600">
                    {t.finalScore}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama, area, skill..."
            className="input pl-9"
          />
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(["all", "available", "busy"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                status === s
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {s === "all" ? "Semua" : s === "available" ? "Available" : "Busy"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <Link
            key={t.id}
            href={`/technicians/${t.id}`}
            className="card card-hover group p-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {t.avatar && (
                    <img
                      src={t.avatar}
                      alt={`Avatar ${t.name}`}
                      className="h-14 w-14 rounded-full object-cover ring-2 ring-white"
                    />
                  )}
                  <span
                    className={cn(
                      "absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white",
                      t.available ? "bg-emerald-500" : "bg-rose-500"
                    )}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold group-hover:text-brand-700">
                    {t.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Score
                </p>
                <p className="text-lg font-bold">{t.finalScore}</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" />
                <span className="font-semibold">{t.rating.toFixed(1)}</span>
                <span className="text-slate-400">({t.totalSpk} SPK)</span>
              </div>
              {t.region && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <MapPin className="h-3.5 w-3.5" /> {t.region}
                </span>
              )}
            </div>

            {t.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.skills.slice(0, 3).map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}

        {filtered.length === 0 && (
          <div className="card col-span-full flex flex-col items-center justify-center p-10 text-center">
            <p className="text-sm font-medium">Tidak ada teknisi</p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ubah filter atau kata kunci.
            </p>
          </div>
        )}
      </div>

      {showCreate && (
        <CreateTechnicianModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

function CreateTechnicianModal({
  onClose,
  onCreated
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await createTechnicianAction(formData);
      if (!r.ok) setError(r.error ?? "Gagal menambah teknisi");
      else onCreated();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 fade-enter"
        onClick={onClose}
      />
      <form
        action={onSubmit}
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Tambah Teknisi</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>
        <div className="space-y-3">
          {error && (
            <div className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <Field label="Nama" required>
            <input name="name" required className="input" />
          </Field>
          <Field label="Role">
            <input
              name="role"
              defaultValue="Field Technician"
              className="input"
            />
          </Field>
          <Field label="Area / Region">
            <input name="region" placeholder="Jakarta" className="input" />
          </Field>
          <Field label="Skills (pisah dengan koma)">
            <input
              name="skills"
              placeholder="Networking, CCTV, Printer"
              className="input"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Batal
            </button>
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}

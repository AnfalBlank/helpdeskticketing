"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Star,
  Phone,
  MessageCircle,
  Pencil,
  Trash2,
  Check,
  X
} from "lucide-react";
import Rating from "@/components/ui/Rating";
import { cn, formatDateTime } from "@/lib/utils";
import {
  deleteTechnicianAction,
  updateTechnicianAction
} from "@/app/actions";
import type { Review, SPK, Technician, Ticket } from "@/lib/types";

const TABS = [
  { k: "overview", l: "Overview" },
  { k: "performance", l: "Performance" },
  { k: "schedule", l: "Schedule" },
  { k: "reviews", l: "Reviews" }
] as const;
type TabKey = (typeof TABS)[number]["k"];

export default function TechnicianDetailClient({
  tech: initialTech,
  reviews,
  techSpks,
  ticketsById
}: {
  tech: Technician;
  reviews: Review[];
  techSpks: SPK[];
  ticketsById: Record<string, Ticket | null>;
}) {
  const router = useRouter();
  const [tech, setTech] = useState(initialTech);
  const [tab, setTab] = useState<TabKey>("overview");
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleToggleAvailability() {
    startTransition(async () => {
      const next = !tech.available;
      const r = await updateTechnicianAction(tech.id, { available: next });
      if (r.ok) setTech({ ...tech, available: next });
      else setError("Gagal mengubah status");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(`Hapus teknisi ${tech.name}?`)) return;
    startTransition(async () => {
      try {
        await deleteTechnicianAction(tech.id);
      } catch {
        setError("Gagal menghapus teknisi");
      }
    });
  }

  return (
    <>
      {/* Header */}
      <div className="card overflow-hidden">
        <div className="brand-bar h-24 md:h-28" />
        <div className="px-5 pb-5">
          <div className="-mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {tech.avatar && (
                <img
                  src={tech.avatar}
                  alt={`Avatar ${tech.name}`}
                  className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-md"
                />
              )}
              <div className="pb-1">
                <h2 className="text-xl font-semibold">{tech.name}</h2>
                <p className="text-sm text-slate-500">{tech.role}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  {tech.region && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {tech.region}
                    </span>
                  )}
                  {tech.region && <span className="text-slate-300">•</span>}
                  <button
                    onClick={handleToggleAvailability}
                    disabled={pending}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition",
                      tech.available
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        tech.available ? "bg-emerald-500" : "bg-rose-500"
                      )}
                    />
                    {tech.available ? "Available" : "Busy"}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button className="btn-secondary flex-1 sm:flex-initial">
                <Phone className="h-4 w-4" /> Telpon
              </button>
              <button className="btn-primary flex-1 sm:flex-initial">
                <MessageCircle className="h-4 w-4" /> Chat
              </button>
              <button
                onClick={() => setEditing(true)}
                className="btn-secondary flex-1 sm:flex-initial"
              >
                <Pencil className="h-4 w-4" /> Edit
              </button>
              <button
                onClick={handleDelete}
                className="btn-ghost flex-1 text-rose-600 hover:bg-rose-50 sm:flex-initial"
                disabled={pending}
              >
                <Trash2 className="h-4 w-4" /> Hapus
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Final Score" value={tech.finalScore} />
            <Stat label="Total SPK" value={tech.totalSpk} />
            <Stat
              label="Rating"
              value={
                <span className="inline-flex items-center gap-1">
                  {tech.rating.toFixed(1)}
                  <Star className="h-4 w-4 fill-amber-400 stroke-amber-400" />
                </span>
              }
            />
            <Stat label="SLA Score" value={`${tech.slaScore}%`} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card p-1">
        <div className="flex overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={cn(
                "flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition",
                tab === t.k
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {t.l}
            </button>
          ))}
        </div>
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Skills</h3>
            {tech.skills.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Belum ada skill.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {tech.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Catatan</h3>
            <p className="mt-2 text-sm text-slate-600">
              Telah menyelesaikan {tech.totalSpk} pekerjaan dengan rata-rata
              kepuasan customer {tech.rating.toFixed(1)} dari 5.
            </p>
          </div>
        </div>
      )}

      {tab === "performance" && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold">Performance Breakdown</h3>
          <div className="mt-3 space-y-3">
            <Bar label="Difficulty Score (40%)" value={tech.difficultyScore} />
            <Bar label="SLA Score (20%)" value={tech.slaScore} />
            <Bar
              label="Rating Score (20%)"
              value={Math.round((tech.rating / 5) * 100)}
            />
            <Bar label="Efficiency (20%)" value={tech.efficiencyScore} />
          </div>
        </div>
      )}

      {tab === "schedule" && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold">Jadwal</h3>
          {techSpks.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              Tidak ada jadwal aktif.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {techSpks.map((s) => {
                const ticket = ticketsById[s.ticketId];
                return (
                  <li
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{s.spkNumber}</p>
                      <p className="truncate text-xs text-slate-500">
                        {ticket?.customer ?? "-"} · {s.location}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(s.start)} - {formatDateTime(s.end)}
                      </p>
                    </div>
                    <span className="badge status-onsite">{s.status}</span>
                    {ticket && (
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="text-xs text-brand-600 hover:underline"
                      >
                        Buka ticket →
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-3">
          {reviews.length === 0 && (
            <div className="card p-6 text-center text-sm text-slate-500">
              Belum ada review.
            </div>
          )}
          {reviews.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{r.customer}</p>
                <Rating value={r.rating} size={14} />
              </div>
              {r.comment && (
                <p className="mt-2 text-sm text-slate-600">“{r.comment}”</p>
              )}
              <p className="mt-2 text-xs text-slate-400">
                {formatDateTime(r.createdAt)}
              </p>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <EditTechnicianModal
          tech={tech}
          onClose={() => setEditing(false)}
          onSaved={(next) => {
            setTech(next);
            setEditing(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

function EditTechnicianModal({
  tech,
  onClose,
  onSaved
}: {
  tech: Technician;
  onClose: () => void;
  onSaved: (t: Technician) => void;
}) {
  const [name, setName] = useState(tech.name);
  const [role, setRole] = useState(tech.role);
  const [region, setRegion] = useState(tech.region ?? "");
  const [skills, setSkills] = useState(tech.skills.join(", "));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function save() {
    setError(null);
    startTransition(async () => {
      const r = await updateTechnicianAction(tech.id, {
        name,
        role,
        region,
        skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      });
      if (!r.ok) setError("Gagal menyimpan");
      else
        onSaved({
          ...tech,
          name,
          role,
          region,
          skills: skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        });
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 fade-enter"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Edit Teknisi</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3">
          {error && (
            <div className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <Field label="Nama">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Role">
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Region">
            <input
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Skills (pisah koma)">
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="input"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button
              onClick={save}
              className="btn-primary"
              disabled={pending}
            >
              <Check className="h-4 w-4" />
              Simpan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full brand-bar transition-all"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

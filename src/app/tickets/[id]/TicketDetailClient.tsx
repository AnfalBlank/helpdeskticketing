"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  ClipboardCheck,
  FileText,
  Star,
  CheckCircle2,
  Image as ImageIcon,
  PenLine,
  ChevronRight,
  Trash2,
  Send,
  UserPlus
} from "lucide-react";
import {
  PriorityPill,
  StatusPill,
  DifficultyPill
} from "@/components/ui/Pill";
import SLABar from "@/components/ui/SLABar";
import Rating from "@/components/ui/Rating";
import { cn, formatDateTime } from "@/lib/utils";
import {
  addCommentAction,
  approveBAAction,
  assignTicketAction,
  changeTicketStatusAction,
  createSPKAction,
  deleteTicketAction,
  generateRatingTokenAction,
  saveBAAction,
  updateSPKStatusAction
} from "@/app/actions";
import type {
  Activity,
  BA,
  Review,
  SPK,
  Technician,
  Ticket,
  TicketStatus,
  SPKStatus
} from "@/lib/types";

const TABS = [
  { k: "timeline", label: "Timeline", Icon: MessageSquare },
  { k: "spk", label: "SPK", Icon: FileText },
  { k: "ba", label: "BA", Icon: PenLine },
  { k: "rating", label: "Rating", Icon: Star }
] as const;
type TabKey = (typeof TABS)[number]["k"];

const STATUS_OPTIONS: TicketStatus[] = [
  "Open",
  "In Progress",
  "Onsite",
  "Resolved",
  "Closed",
  "Overdue"
];

const SPK_STATUS_OPTIONS: SPKStatus[] = [
  "Scheduled",
  "On The Way",
  "Onsite",
  "Completed",
  "Cancelled"
];

export default function TicketDetailClient({
  ticket,
  tech,
  activities,
  spk,
  ba,
  review,
  technicians
}: {
  ticket: Ticket;
  tech: Technician | null;
  activities: Activity[];
  spk: SPK | null;
  ba: BA | null;
  review: Review | null;
  technicians: Technician[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("timeline");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showAssign, setShowAssign] = useState(false);
  const [showCreateSpk, setShowCreateSpk] = useState(false);
  const [comment, setComment] = useState("");
  const [tokenLink, setTokenLink] = useState<string | null>(null);

  function refresh() {
    router.refresh();
  }

  function handleStatusChange(next: TicketStatus) {
    setError(null);
    startTransition(async () => {
      const r = await changeTicketStatusAction(ticket.id, next);
      if (!r.ok) setError("Gagal mengubah status");
      refresh();
    });
  }

  function handleDelete() {
    if (!confirm("Hapus ticket ini? Tindakan ini tidak bisa dibatalkan."))
      return;
    startTransition(async () => {
      try {
        await deleteTicketAction(ticket.id);
      } catch {
        setError("Gagal menghapus ticket");
      }
    });
  }

  function handleAssign(techId: string) {
    setShowAssign(false);
    startTransition(async () => {
      const r = await assignTicketAction(ticket.id, techId);
      if (!r.ok) setError("Gagal assign teknisi");
      refresh();
    });
  }

  function handleSendComment() {
    if (!comment.trim()) return;
    startTransition(async () => {
      const r = await addCommentAction(ticket.id, comment);
      if (!r.ok) setError(r.error ?? "Gagal mengirim komentar");
      else setComment("");
      refresh();
    });
  }

  async function handleGenerateToken() {
    const r = await generateRatingTokenAction(ticket.id);
    if (r.ok) {
      const url = `${window.location.origin}/rating/${r.token}`;
      setTokenLink(url);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // ignore
      }
    }
  }

  return (
    <>
      {/* Header */}
      <div className="card overflow-hidden">
        <div className="brand-bar h-1.5" />
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500">
              {ticket.code}
            </span>
            <PriorityPill priority={ticket.priority} />
            <StatusPill status={ticket.status} />
            <DifficultyPill value={ticket.difficulty} />
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight md:text-2xl">
            {ticket.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{ticket.description}</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoRow
              Icon={Clock}
              label="Dibuat"
              value={formatDateTime(ticket.createdAt)}
            />
            <InfoRow
              Icon={Clock}
              label="SLA Due"
              value={formatDateTime(ticket.slaDueAt)}
            />
            <InfoRow Icon={MapPin} label="Kategori" value={ticket.category} />
          </div>

          <div className="mt-4">
            <SLABar createdAt={ticket.createdAt} dueAt={ticket.slaDueAt} />
          </div>

          {error && (
            <div className="mt-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => setShowCreateSpk(true)}
              className="btn-primary"
              disabled={pending || !!spk}
            >
              <ClipboardCheck className="h-4 w-4" />
              {spk ? "SPK sudah dibuat" : "Generate SPK"}
            </button>
            <button
              onClick={() => setShowAssign(true)}
              className="btn-secondary"
              disabled={pending}
            >
              <UserPlus className="h-4 w-4" />
              {tech ? "Reassign" : "Assign Teknisi"}
            </button>
            <select
              value={ticket.status}
              onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
              disabled={pending}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm hover:bg-slate-50 disabled:opacity-50"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              onClick={handleDelete}
              className="btn-ghost text-rose-600 hover:bg-rose-50"
              disabled={pending}
            >
              <Trash2 className="h-4 w-4" />
              Hapus
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Tabs */}
          <div className="card p-1">
            <div role="tablist" className="flex overflow-x-auto no-scrollbar">
              {TABS.map((t) => (
                <button
                  key={t.k}
                  role="tab"
                  aria-selected={tab === t.k}
                  onClick={() => setTab(t.k)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    tab === t.k
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <t.Icon className="h-4 w-4" />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === "timeline" && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold">Aktivitas</h3>
              {activities.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  Belum ada aktivitas.
                </p>
              ) : (
                <ol className="relative mt-4 space-y-5 border-l border-slate-200 pl-5">
                  {activities.map((a) => (
                    <li key={a.id} className="relative">
                      <span className="absolute -left-[26px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 ring-4 ring-white">
                        <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                      </span>
                      <p className="text-sm font-medium">{a.message}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {a.actor} · {formatDateTime(a.createdAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-700">
                  Tambah komentar
                </p>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tulis update atau catatan internal..."
                  className="input mt-2"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={handleSendComment}
                    className="btn-primary"
                    disabled={pending || !comment.trim()}
                  >
                    <Send className="h-4 w-4" />
                    Kirim
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "spk" && (
            <SPKSection spk={spk} ticketId={ticket.id} pending={pending} />
          )}

          {tab === "ba" && (
            <BASection
              ba={ba}
              spk={spk}
              ticketId={ticket.id}
              pending={pending}
            />
          )}

          {tab === "rating" && (
            <RatingSection
              review={review}
              tokenLink={tokenLink}
              onGenerate={handleGenerateToken}
              ticketStatus={ticket.status}
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Customer</h3>
            <div className="mt-3 flex items-center gap-3">
              {ticket.customerAvatar && (
                <img
                  src={ticket.customerAvatar}
                  alt={`Avatar ${ticket.customer}`}
                  className="h-12 w-12 rounded-full object-cover"
                />
              )}
              <div>
                <p className="text-sm font-semibold">{ticket.customer}</p>
                <p className="text-xs text-slate-500">via {ticket.channel}</p>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Teknisi</h3>
              {tech && (
                <Link
                  href={`/technicians/${tech.id}`}
                  className="inline-flex items-center text-xs text-brand-600 hover:underline"
                >
                  Profil <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
            {tech ? (
              <Link
                href={`/technicians/${tech.id}`}
                className="mt-3 flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
              >
                {tech.avatar && (
                  <img
                    src={tech.avatar}
                    alt={`Avatar ${tech.name}`}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{tech.name}</p>
                  <p className="truncate text-xs text-slate-500">{tech.role}</p>
                  <Rating value={tech.rating} size={12} />
                </div>
              </Link>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                Belum ada teknisi yang ditugaskan.
              </p>
            )}
          </div>
        </aside>
      </div>

      {showAssign && (
        <AssignModal
          technicians={technicians}
          currentId={tech?.id ?? null}
          onClose={() => setShowAssign(false)}
          onPick={handleAssign}
        />
      )}

      {showCreateSpk && (
        <CreateSpkModal
          ticketId={ticket.id}
          defaultLocation=""
          technicians={technicians}
          defaultTech={tech?.id ?? null}
          onClose={() => setShowCreateSpk(false)}
          onCreated={() => {
            setShowCreateSpk(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

function InfoRow({
  Icon,
  label,
  value
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100">
        <Icon className="h-4 w-4 text-slate-500" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function SPKSection({
  spk,
  ticketId,
  pending
}: {
  spk: SPK | null;
  ticketId: string;
  pending: boolean;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  function changeStatus(newStatus: SPKStatus) {
    if (!spk) return;
    startTransition(async () => {
      await updateSPKStatusAction(spk.id, newStatus);
      router.refresh();
    });
  }

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold">Surat Perintah Kerja</h3>
      {spk ? (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <InfoRow
              Icon={FileText}
              label="No. SPK"
              value={spk.spkNumber}
            />
            <InfoRow Icon={MapPin} label="Lokasi" value={spk.location || "-"} />
            <InfoRow
              Icon={Clock}
              label="Mulai"
              value={formatDateTime(spk.start)}
            />
            <InfoRow
              Icon={Clock}
              label="Selesai"
              value={formatDateTime(spk.end)}
            />
          </div>
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-slate-700">
              Update Status SPK
            </p>
            <div className="flex flex-wrap gap-2">
              {SPK_STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(s)}
                  disabled={pending || spk.status === s}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                    spk.status === s
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 disabled:opacity-50"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-500">Belum ada SPK</p>
          <p className="mt-1 text-xs text-slate-400">
            Klik tombol “Generate SPK” di atas untuk membuat.
          </p>
        </div>
      )}
    </div>
  );
}

function BASection({
  ba,
  spk,
  ticketId,
  pending
}: {
  ba: BA | null;
  spk: SPK | null;
  ticketId: string;
  pending: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(!ba);
  const [description, setDescription] = useState(ba?.description ?? "");
  const [savePending, startSave] = useTransition();

  if (!spk) {
    return (
      <div className="card p-5">
        <h3 className="text-sm font-semibold">Berita Acara</h3>
        <p className="mt-2 text-sm text-slate-500">
          Buat SPK terlebih dahulu sebelum mengisi BA.
        </p>
      </div>
    );
  }

  const spkId = spk.id;

  function save() {
    if (!description.trim()) return;
    startSave(async () => {
      await saveBAAction({
        spkId,
        description,
        ticketId
      });
      setEditing(false);
      router.refresh();
    });
  }

  function approve() {
    startSave(async () => {
      await approveBAAction(spkId, ticketId);
      router.refresh();
    });
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Berita Acara</h3>
        {ba && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-brand-600 hover:underline"
          >
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-3 space-y-3">
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi pekerjaan, kondisi, hasil temuan..."
            className="input"
          />
          <div className="flex justify-end gap-2">
            {ba && (
              <button
                onClick={() => {
                  setEditing(false);
                  setDescription(ba.description);
                }}
                className="btn-secondary"
              >
                Batal
              </button>
            )}
            <button
              onClick={save}
              className="btn-primary"
              disabled={savePending || pending || !description.trim()}
            >
              Simpan BA
            </button>
          </div>
        </div>
      ) : ba ? (
        <>
          <p className="mt-2 text-sm text-slate-600">{ba.description}</p>
          <p className="mt-3 text-xs font-semibold text-slate-700">
            Foto Pengerjaan
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(ba.photoUrls.length > 0 ? ba.photoUrls : ["", "", ""]).map(
              (url, i) => (
                <div
                  key={i}
                  className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400"
                >
                  {url ? (
                    <img
                      src={url}
                      alt={`Foto ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6" />
                  )}
                </div>
              )
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-200 p-3">
            <div>
              <p className="text-xs font-semibold">Persetujuan Customer</p>
              <p className="text-xs text-slate-500">
                {ba.approvedAt
                  ? `Disetujui ${formatDateTime(ba.approvedAt)}`
                  : "Menunggu persetujuan"}
              </p>
            </div>
            {ba.approvedAt ? (
              <span className="badge status-resolved">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approved
              </span>
            ) : (
              <button
                onClick={approve}
                className="btn-primary"
                disabled={savePending}
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve
              </button>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

function RatingSection({
  review,
  tokenLink,
  onGenerate,
  ticketStatus
}: {
  review: Review | null;
  tokenLink: string | null;
  onGenerate: () => void;
  ticketStatus: TicketStatus;
}) {
  if (review) {
    return (
      <div className="card p-6 text-center">
        <h3 className="text-sm font-semibold">Customer Rating</h3>
        <div className="mt-4 flex flex-col items-center gap-2">
          <Rating value={review.rating} size={28} />
          <p className="text-3xl font-bold">{review.rating.toFixed(1)}</p>
          {review.comment && (
            <p className="max-w-md text-sm text-slate-600">
              “{review.comment}”
            </p>
          )}
          <p className="text-xs text-slate-400">
            {review.customer} · {formatDateTime(review.createdAt)}
          </p>
          {review.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {review.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const canGenerate = ["Resolved", "Closed"].includes(ticketStatus);

  return (
    <div className="card p-5 text-center">
      <h3 className="text-sm font-semibold">Customer Rating</h3>
      <p className="mt-2 text-sm text-slate-500">
        Belum ada rating dari customer.
      </p>
      <button
        onClick={onGenerate}
        className="btn-primary mt-4"
        disabled={!canGenerate}
        title={!canGenerate ? "Ticket harus Resolved/Closed" : undefined}
      >
        <Star className="h-4 w-4" />
        Generate Link Rating
      </button>
      {tokenLink && (
        <div className="mt-4 rounded-xl bg-brand-50 p-3 text-left text-xs text-brand-800">
          <p className="font-semibold">Link rating berhasil dibuat:</p>
          <p className="mt-1 break-all">
            <a
              href={tokenLink}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              {tokenLink}
            </a>
          </p>
          <p className="mt-1 text-[11px] text-brand-700">
            Link sudah disalin ke clipboard.
          </p>
        </div>
      )}
    </div>
  );
}

function AssignModal({
  technicians,
  currentId,
  onClose,
  onPick
}: {
  technicians: Technician[];
  currentId: string | null;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () =>
      technicians.filter((t) =>
        t.name.toLowerCase().includes(q.toLowerCase())
      ),
    [q, technicians]
  );
  return (
    <Modal title="Assign Teknisi" onClose={onClose}>
      <input
        placeholder="Cari teknisi..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="input mb-3"
      />
      <ul className="max-h-72 space-y-1 overflow-y-auto">
        {filtered.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => onPick(t.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-2 text-left transition",
                currentId === t.id
                  ? "border-brand-600 bg-brand-50"
                  : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              {t.avatar && (
                <img
                  src={t.avatar}
                  alt=""
                  className="h-9 w-9 rounded-full object-cover"
                />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {t.role} · ⭐ {t.rating.toFixed(1)} · Score {t.finalScore}
                </p>
              </div>
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  t.available ? "bg-emerald-500" : "bg-rose-500"
                )}
              />
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
            Tidak ada teknisi cocok.
          </li>
        )}
      </ul>
    </Modal>
  );
}

function CreateSpkModal({
  ticketId,
  technicians,
  defaultTech,
  defaultLocation,
  onClose,
  onCreated
}: {
  ticketId: string;
  technicians: Technician[];
  defaultTech: string | null;
  defaultLocation: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [techId, setTechId] = useState(defaultTech ?? technicians[0]?.id ?? "");
  const [start, setStart] = useState(() => toLocalInput(new Date()));
  const [end, setEnd] = useState(() =>
    toLocalInput(new Date(Date.now() + 2 * 3600 * 1000))
  );
  const [location, setLocation] = useState(defaultLocation);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit() {
    setError(null);
    if (!techId) {
      setError("Pilih teknisi");
      return;
    }
    if (!start || !end) {
      setError("Atur waktu mulai/selesai");
      return;
    }
    startTransition(async () => {
      const r = await createSPKAction({
        ticketId,
        technicianId: techId,
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
        location
      });
      if (!r.ok) {
        setError(r.error ?? "Gagal membuat SPK");
        return;
      }
      onCreated();
    });
  }

  return (
    <Modal title="Generate SPK" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Teknisi">
          <select
            value={techId}
            onChange={(e) => setTechId(e.target.value)}
            className="input"
          >
            {technicians.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.role}) {t.available ? "" : "[busy]"}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Mulai">
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Selesai">
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="input"
            />
          </Field>
        </div>
        <Field label="Lokasi">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Alamat lengkap"
            className="input"
          />
        </Field>
        {error && (
          <div className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary">
            Batal
          </button>
          <button
            onClick={submit}
            className="btn-primary"
            disabled={pending}
          >
            {pending ? "Membuat..." : "Buat SPK"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function Modal({
  title,
  onClose,
  children
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 fade-enter"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>
        {children}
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

function toLocalInput(d: Date) {
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

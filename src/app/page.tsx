import Link from "next/link";
import {
  TicketCheck,
  CheckCircle2,
  Timer,
  UserCheck,
  TrendingUp,
  ChevronRight,
  AlertTriangle,
  Plus
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import TicketCard from "@/components/tickets/TicketCard";
import Rating from "@/components/ui/Rating";
import PageHeader from "@/components/ui/PageHeader";
import { listTickets, listTechnicians, listReviews } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tickets, technicians, reviews] = await Promise.all([
    listTickets(),
    listTechnicians(),
    listReviews()
  ]);

  const open = tickets.filter((t) =>
    ["Open", "In Progress", "Onsite", "Overdue"].includes(t.status)
  ).length;
  const closed = tickets.filter((t) =>
    ["Resolved", "Closed"].includes(t.status)
  ).length;
  const overdue = tickets.filter((t) => t.status === "Overdue").length;
  const availableTechs = technicians.filter((t) => t.available).length;

  const priorityRank: Record<string, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3
  };
  const topTickets = [...tickets]
    .sort(
      (a, b) =>
        (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9)
    )
    .slice(0, 4);

  const topTechs = [...technicians]
    .sort((a, b) => b.finalScore - a.finalScore)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Halo, Admin 👋"
        description="Ringkasan operasional helpdesk hari ini."
        actions={
          <Link
            href="/tickets/new"
            className="btn-primary hidden md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New Ticket
          </Link>
        }
      />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Open Tickets"
          value={open}
          Icon={TicketCheck}
          tone="blue"
        />
        <StatCard
          label="Resolved"
          value={closed}
          Icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Overdue SLA"
          value={overdue}
          Icon={Timer}
          tone="rose"
        />
        <StatCard
          label="Teknisi Tersedia"
          value={`${availableTechs}/${technicians.length}`}
          Icon={UserCheck}
          tone="violet"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Perlu Perhatian</h2>
            <Link
              href="/tickets"
              className="inline-flex items-center text-sm text-brand-600 hover:text-brand-700"
            >
              Lihat semua <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {topTickets.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              Belum ada ticket. Klik “New Ticket” untuk membuat.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {topTickets.map((t) => (
                <TicketCard key={t.id} ticket={t} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="brand-bar h-1" />
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">SLA AI Alert</p>
                  <p className="text-xs text-slate-500">
                    {overdue} ticket sudah / akan melewati SLA dalam waktu
                    dekat.
                  </p>
                </div>
              </div>
              <Link
                href="/tickets"
                className="mt-3 inline-flex items-center text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                Tinjau ticket <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Top Performer</h3>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
            {topTechs.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Belum ada teknisi.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {topTechs.map((t, i) => (
                  <li key={t.id}>
                    <Link
                      href={`/technicians/${t.id}`}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 p-2 transition hover:border-brand-200 hover:bg-brand-50/40"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                        {i + 1}
                      </span>
                      {t.avatar && (
                        <img
                          src={t.avatar}
                          alt={`Avatar ${t.name}`}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.name}</p>
                        <p className="truncate text-xs text-slate-500">
                          {t.role}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{t.finalScore}</p>
                        <Rating value={t.rating} size={12} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Review Terbaru</h3>
              <Link
                href="/reviews"
                className="text-xs text-brand-600 hover:underline"
              >
                Semua
              </Link>
            </div>
            {reviews.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">Belum ada review.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {reviews.slice(0, 2).map((r) => (
                  <li key={r.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-700">
                        {r.customer}
                      </p>
                      <Rating value={r.rating} size={12} />
                    </div>
                    {r.comment && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        “{r.comment}”
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

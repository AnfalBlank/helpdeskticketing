import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import {
  Activity,
  CheckCircle2,
  TicketCheck,
  Timer,
  Users
} from "lucide-react";
import { listTechnicians, listTickets } from "@/lib/repo";
import AnalyticsCharts from "./AnalyticsCharts";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [tickets, technicians] = await Promise.all([
    listTickets(),
    listTechnicians()
  ]);

  const total = tickets.length;
  const resolved = tickets.filter((t) =>
    ["Resolved", "Closed"].includes(t.status)
  ).length;
  const activeTechs = technicians.filter((t) => t.available).length;

  // Avg resolution: from createdAt → resolvedAt for resolved/closed
  const resolutions = tickets
    .filter((t) => t.resolvedAt)
    .map(
      (t) =>
        new Date(t.resolvedAt as string).getTime() -
        new Date(t.createdAt).getTime()
    );
  const avgMs =
    resolutions.length > 0
      ? resolutions.reduce((a, b) => a + b, 0) / resolutions.length
      : 0;
  const avgHours = Math.floor(avgMs / 3600000);
  const avgMin = Math.floor((avgMs % 3600000) / 60000);
  const avgLabel = resolutions.length > 0 ? `${avgHours}h ${avgMin}m` : "-";

  // 7-day trend
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const trend = days.map((d) => {
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    const open = tickets.filter((t) => {
      const c = new Date(t.createdAt).getTime();
      return c >= d.getTime() && c < next.getTime();
    }).length;
    const closed = tickets.filter((t) => {
      if (!t.resolvedAt) return false;
      const c = new Date(t.resolvedAt).getTime();
      return c >= d.getTime() && c < next.getTime();
    }).length;
    return {
      day: d.toLocaleDateString("id-ID", { weekday: "short" }),
      open,
      closed
    };
  });

  // Categories pie
  const catMap: Record<string, number> = {};
  tickets.forEach((t) => {
    catMap[t.category] = (catMap[t.category] ?? 0) + 1;
  });
  const categories = Object.entries(catMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // SLA last 4 weeks (compute from resolvedAt vs slaDueAt)
  const slaTrend = Array.from({ length: 4 }, (_, i) => {
    const start = new Date();
    start.setDate(start.getDate() - 7 * (3 - i));
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const inRange = tickets.filter((t) => {
      const c = new Date(t.createdAt).getTime();
      return c >= start.getTime() && c < end.getTime();
    });
    const onTime = inRange.filter((t) => {
      if (!t.resolvedAt) return t.status !== "Overdue";
      return (
        new Date(t.resolvedAt).getTime() <= new Date(t.slaDueAt).getTime()
      );
    }).length;
    const value =
      inRange.length === 0 ? 100 : Math.round((onTime / inRange.length) * 100);
    return { week: `W${i + 1}`, value };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Insight performa operasional, SLA dan kepuasan customer."
      />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Total Tickets"
          value={total}
          Icon={TicketCheck}
          tone="blue"
        />
        <StatCard
          label="Resolved"
          value={resolved}
          Icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Avg Resolution"
          value={avgLabel}
          Icon={Timer}
          tone="amber"
        />
        <StatCard
          label="Active Technicians"
          value={`${activeTechs}/${technicians.length}`}
          Icon={Users}
          tone="violet"
        />
      </section>

      <AnalyticsCharts
        trend={trend}
        categories={categories}
        slaTrend={slaTrend}
      />
    </div>
  );
}

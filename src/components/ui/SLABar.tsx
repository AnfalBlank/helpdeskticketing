import { cn } from "@/lib/utils";

export default function SLABar({
  createdAt,
  dueAt
}: {
  createdAt: string;
  dueAt: string;
}) {
  const start = new Date(createdAt).getTime();
  const end = new Date(dueAt).getTime();
  const now = Date.now();
  const total = Math.max(end - start, 1);
  const used = Math.min(Math.max(now - start, 0), total);
  const pct = Math.round((used / total) * 100);

  const color =
    pct >= 100
      ? "bg-rose-500"
      : pct >= 80
      ? "bg-orange-500"
      : pct >= 50
      ? "bg-amber-400"
      : "bg-emerald-500";

  const label =
    pct >= 100
      ? "Overdue"
      : pct >= 80
      ? "Mendekati SLA"
      : "Dalam SLA";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span>{label}</span>
        <span>{Math.min(pct, 100)}%</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

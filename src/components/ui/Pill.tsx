import { cn } from "@/lib/utils";

export function StatusPill({
  status,
  className
}: {
  status: string;
  className?: string;
}) {
  const map: Record<string, string> = {
    Open: "status-open",
    "In Progress": "status-progress",
    Onsite: "status-onsite",
    Resolved: "status-resolved",
    Closed: "status-closed",
    Overdue: "status-overdue"
  };
  return (
    <span className={cn("badge", map[status] ?? "status-closed", className)}>
      {status}
    </span>
  );
}

export function PriorityPill({
  priority,
  className
}: {
  priority: string;
  className?: string;
}) {
  const map: Record<string, string> = {
    Low: "prio-low",
    Medium: "prio-medium",
    High: "prio-high",
    Critical: "prio-critical"
  };
  return (
    <span className={cn("badge", map[priority] ?? "prio-low", className)}>
      {priority}
    </span>
  );
}

export function DifficultyPill({ value }: { value: 1 | 2 | 3 | 5 }) {
  const map: Record<number, { label: string; cls: string }> = {
    1: { label: "Easy", cls: "bg-emerald-50 text-emerald-700" },
    2: { label: "Medium", cls: "bg-blue-50 text-blue-700" },
    3: { label: "Hard", cls: "bg-orange-50 text-orange-700" },
    5: { label: "Critical", cls: "bg-rose-50 text-rose-700" }
  };
  const { label, cls } = map[value];
  return <span className={cn("badge", cls)}>{label}</span>;
}

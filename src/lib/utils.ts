import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return String(iso);
  }
}

export function formatTime(iso: string | null | undefined) {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return String(iso);
  }
}

export function formatRelative(iso: string | null | undefined) {
  if (!iso) return "-";
  const d = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.round((d - now) / 60000); // minutes
  const abs = Math.abs(diff);
  if (abs < 60) return diff < 0 ? `${abs}m lalu` : `dalam ${abs}m`;
  const hours = Math.round(abs / 60);
  if (hours < 24) return diff < 0 ? `${hours}j lalu` : `dalam ${hours}j`;
  const days = Math.round(hours / 24);
  return diff < 0 ? `${days}h lalu` : `dalam ${days}h`;
}

export function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s.includes("open")) return "status-open";
  if (s.includes("progress")) return "status-progress";
  if (s.includes("onsite")) return "status-onsite";
  if (s.includes("resolved")) return "status-resolved";
  if (s.includes("closed")) return "status-closed";
  if (s.includes("overdue")) return "status-overdue";
  return "status-closed";
}

export function priorityClass(p: string) {
  const s = p.toLowerCase();
  if (s === "low") return "prio-low";
  if (s === "medium") return "prio-medium";
  if (s === "high") return "prio-high";
  if (s === "critical") return "prio-critical";
  return "prio-low";
}

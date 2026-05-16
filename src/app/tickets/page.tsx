import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { listTickets } from "@/lib/repo";
import TicketsClient from "./TicketsClient";
import type { TicketStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TicketsPage({
  searchParams
}: {
  searchParams?: { status?: string; q?: string };
}) {
  const status = (searchParams?.status as TicketStatus) || undefined;
  const q = searchParams?.q || undefined;
  const tickets = await listTickets({ status, q });
  const all = await listTickets();
  const counts: Record<string, number> = { all: all.length };
  all.forEach((t) => {
    counts[t.status] = (counts[t.status] ?? 0) + 1;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tickets"
        description="Kelola seluruh permintaan support dan field service."
        actions={
          <Link href="/tickets/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Buat Ticket</span>
            <span className="sm:hidden">Baru</span>
          </Link>
        }
      />
      <TicketsClient
        initialTickets={tickets}
        counts={counts}
        initialStatus={status ?? "all"}
        initialQ={q ?? ""}
      />
    </div>
  );
}

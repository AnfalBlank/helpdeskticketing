import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getBA,
  getTechnician,
  getTicket,
  getTicketSPK,
  listActivities,
  listReviews,
  listTechnicians
} from "@/lib/repo";
import { notFound } from "next/navigation";
import TicketDetailClient from "./TicketDetailClient";

export const dynamic = "force-dynamic";

export default async function TicketDetailPage({
  params
}: {
  params: { id: string };
}) {
  const ticket = await getTicket(params.id);
  if (!ticket) notFound();

  const [tech, activities, spk, allTechnicians, allReviews] = await Promise.all([
    ticket.assignedTo ? getTechnician(ticket.assignedTo) : Promise.resolve(null),
    listActivities(ticket.id),
    getTicketSPK(ticket.id),
    listTechnicians(),
    listReviews()
  ]);

  const ba = spk ? await getBA(spk.id) : null;
  const ticketReview = allReviews.find((r) => r.ticketId === ticket.id) ?? null;

  return (
    <div className="space-y-5">
      <Link
        href="/tickets"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
      </Link>

      <TicketDetailClient
        ticket={ticket}
        tech={tech}
        activities={activities}
        spk={spk}
        ba={ba}
        review={ticketReview}
        technicians={allTechnicians}
      />
    </div>
  );
}

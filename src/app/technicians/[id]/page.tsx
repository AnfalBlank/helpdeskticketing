import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getTechnician,
  getTechnicianReviews,
  getTechnicianSPK,
  getTicket
} from "@/lib/repo";
import { notFound } from "next/navigation";
import TechnicianDetailClient from "./TechnicianDetailClient";
import type { Ticket } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TechnicianProfilePage({
  params
}: {
  params: { id: string };
}) {
  const tech = await getTechnician(params.id);
  if (!tech) notFound();

  const [reviews, techSpks] = await Promise.all([
    getTechnicianReviews(tech.id),
    getTechnicianSPK(tech.id)
  ]);

  const ticketsById: Record<string, Ticket | null> = {};
  await Promise.all(
    techSpks.map(async (s) => {
      ticketsById[s.ticketId] = await getTicket(s.ticketId);
    })
  );

  return (
    <div className="space-y-5">
      <Link
        href="/technicians"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali
      </Link>

      <TechnicianDetailClient
        tech={tech}
        reviews={reviews}
        techSpks={techSpks}
        ticketsById={ticketsById}
      />
    </div>
  );
}

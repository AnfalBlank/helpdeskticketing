import Link from "next/link";
import { Clock, MapPin, MessageSquare } from "lucide-react";
import type { Ticket } from "@/lib/types";
import { formatDateTime, formatRelative } from "@/lib/utils";
import { PriorityPill, StatusPill } from "@/components/ui/Pill";
import SLABar from "@/components/ui/SLABar";

export default function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className="card card-hover group flex h-full flex-col p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              {ticket.code}
            </span>
            <PriorityPill priority={ticket.priority} />
            <StatusPill status={ticket.status} />
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-brand-700 sm:text-[15px]">
            {ticket.title}
          </h3>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            {ticket.customerAvatar && (
              <img
                src={ticket.customerAvatar}
                alt={`Avatar ${ticket.customer}`}
                className="h-5 w-5 rounded-full object-cover"
              />
            )}
            <span className="truncate">{ticket.customer}</span>
            <span className="text-slate-300">•</span>
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{ticket.channel}</span>
          </div>
        </div>

        {ticket.technicianName ? (
          <div className="flex shrink-0 flex-col items-center text-center">
            {ticket.technicianAvatar && (
              <img
                src={ticket.technicianAvatar}
                alt={`Avatar ${ticket.technicianName}`}
                className="h-9 w-9 rounded-full border-2 border-white object-cover shadow"
              />
            )}
            <span className="mt-1 max-w-[72px] truncate text-[10px] text-slate-500">
              {ticket.technicianName.split(" ")[0]}
            </span>
          </div>
        ) : (
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            Unassigned
          </span>
        )}
      </div>

      <div className="mt-3">
        <SLABar createdAt={ticket.createdAt} dueAt={ticket.slaDueAt} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {formatRelative(ticket.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {ticket.category}
        </span>
        <span className="ml-auto hidden sm:inline">
          SLA: {formatDateTime(ticket.slaDueAt)}
        </span>
      </div>
    </Link>
  );
}

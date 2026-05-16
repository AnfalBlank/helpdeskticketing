import { NextResponse } from "next/server";
import { createTicket, listTickets } from "@/lib/repo";
import type { Channel, Priority, TicketStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = (searchParams.get("status") ?? undefined) as
    | TicketStatus
    | undefined;
  const q = searchParams.get("q") ?? undefined;
  const tickets = await listTickets({ status, q });
  return NextResponse.json({ data: tickets });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.customerName || !body?.title || !body?.description) {
      return NextResponse.json(
        { error: "customerName, title, description wajib diisi" },
        { status: 400 }
      );
    }
    const t = await createTicket({
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      title: body.title,
      description: body.description,
      category: body.category ?? "Other",
      channel: (body.channel ?? "Web") as Channel,
      priority: (body.priority ?? "Medium") as Priority,
      difficulty: body.difficulty,
      slaHours: body.slaHours
    });
    return NextResponse.json({ data: t }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}

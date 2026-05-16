import { NextResponse } from "next/server";
import { listTechnicians, listTickets } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ tickets: [], technicians: [] });

  const [tickets, technicians] = await Promise.all([
    listTickets({ q, limit: 5 }),
    listTechnicians()
  ]);

  const term = q.toLowerCase();
  const techMatches = technicians
    .filter((t) => t.name.toLowerCase().includes(term))
    .slice(0, 4);

  return NextResponse.json({
    tickets: tickets.map((t) => ({
      id: t.id,
      title: t.title,
      code: t.code,
      customer: t.customer
    })),
    technicians: techMatches.map((t) => ({
      id: t.id,
      name: t.name,
      role: t.role
    }))
  });
}

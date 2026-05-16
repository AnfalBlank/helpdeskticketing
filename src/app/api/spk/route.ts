import { NextResponse } from "next/server";
import { createSPK, listSPK } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await listSPK() });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.ticketId || !body?.technicianId || !body?.start || !body?.end) {
      return NextResponse.json(
        { error: "ticketId, technicianId, start, end wajib" },
        { status: 400 }
      );
    }
    const s = await createSPK({
      ticketId: body.ticketId,
      technicianId: body.technicianId,
      start: body.start,
      end: body.end,
      location: body.location ?? ""
    });
    return NextResponse.json({ data: s }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}

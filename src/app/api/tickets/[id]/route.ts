import { NextResponse } from "next/server";
import { deleteTicket, getTicket, updateTicket } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const t = await getTicket(params.id);
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: t });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    await updateTicket(params.id, body);
    const t = await getTicket(params.id);
    return NextResponse.json({ data: t });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  await deleteTicket(params.id);
  return NextResponse.json({ ok: true });
}

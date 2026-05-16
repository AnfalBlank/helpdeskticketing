import { NextResponse } from "next/server";
import {
  deleteTechnician,
  getTechnician,
  updateTechnician
} from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const t = await getTechnician(params.id);
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: t });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  await updateTechnician(params.id, body);
  return NextResponse.json({ data: await getTechnician(params.id) });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  await deleteTechnician(params.id);
  return NextResponse.json({ ok: true });
}

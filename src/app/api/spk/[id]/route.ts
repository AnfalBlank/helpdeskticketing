import { NextResponse } from "next/server";
import { deleteSPK, updateSPKStatus } from "@/lib/repo";
import type { SPKStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  if (body?.status) {
    await updateSPKStatus(params.id, body.status as SPKStatus);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  await deleteSPK(params.id);
  return NextResponse.json({ ok: true });
}

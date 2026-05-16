import { NextResponse } from "next/server";
import {
  deleteConversation,
  getConversation
} from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  const c = await getConversation(params.id, me.id);
  if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: c });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    await deleteConversation(params.id, me.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 403 }
    );
  }
}

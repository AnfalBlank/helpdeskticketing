import { NextResponse } from "next/server";
import { markRead } from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  await markRead(params.id, me.id);
  return NextResponse.json({ ok: true });
}

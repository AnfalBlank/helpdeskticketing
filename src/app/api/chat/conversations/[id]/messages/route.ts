import { NextResponse } from "next/server";
import { listMessages, sendMessage } from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const since = searchParams.get("since") ?? undefined;
    const messages = await listMessages(params.id, me.id, { since });
    return NextResponse.json({ data: messages });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 403 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    const body = await req.json();
    const msg = await sendMessage({
      conversationId: params.id,
      senderId: me.id,
      body: body?.body ?? "",
      attachments: body?.attachments
    });
    return NextResponse.json({ data: msg }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 400 }
    );
  }
}

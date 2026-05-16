import { NextResponse } from "next/server";
import {
  createDirectConversation,
  createGroupConversation,
  listConversations
} from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getCurrentUser();
  return NextResponse.json({ data: await listConversations(me.id) });
}

export async function POST(req: Request) {
  try {
    const me = await getCurrentUser();
    const body = await req.json();
    if (body?.type === "group") {
      if (!body.title || !Array.isArray(body.memberIds)) {
        return NextResponse.json(
          { error: "title & memberIds wajib" },
          { status: 400 }
        );
      }
      const id = await createGroupConversation({
        title: body.title,
        memberIds: body.memberIds,
        createdBy: me.id
      });
      return NextResponse.json({ data: { id } }, { status: 201 });
    }
    if (!body?.userId)
      return NextResponse.json(
        { error: "userId wajib untuk direct chat" },
        { status: 400 }
      );
    const id = await createDirectConversation(me.id, body.userId);
    return NextResponse.json({ data: { id } }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}

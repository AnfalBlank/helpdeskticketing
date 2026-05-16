import { NextResponse } from "next/server";
import { totalUnread } from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";
import { CURRENT_USER_COOKIE } from "@/lib/current-user";
import { cookies } from "next/headers";
import { getUser } from "@/lib/chat-repo";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getCurrentUser();
  return NextResponse.json({
    data: { user: me, unread: await totalUnread(me.id) }
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const userId = body?.userId;
  if (!userId)
    return NextResponse.json({ error: "userId wajib" }, { status: 400 });
  const u = await getUser(userId);
  if (!u)
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  cookies().set(CURRENT_USER_COOKIE, userId, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
  return NextResponse.json({ data: u });
}

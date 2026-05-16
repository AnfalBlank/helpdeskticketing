import { NextResponse } from "next/server";
import { listUsers } from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getCurrentUser();
  const users = await listUsers(me.id);
  return NextResponse.json({ data: users, currentUser: me });
}

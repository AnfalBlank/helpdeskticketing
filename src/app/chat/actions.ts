"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createDirectConversation,
  createGroupConversation,
  deleteConversation,
  findDirectConversation,
  markRead,
  sendMessage
} from "@/lib/chat-repo";
import { getCurrentUser, CURRENT_USER_COOKIE } from "@/lib/current-user";

export async function startDirectChatAction(otherUserId: string) {
  const me = await getCurrentUser();
  if (otherUserId === me.id)
    return { ok: false as const, error: "Tidak bisa chat ke diri sendiri" };
  const id = await createDirectConversation(me.id, otherUserId);
  revalidatePath("/chat");
  redirect(`/chat/${id}`);
}

export async function createGroupAction(formData: FormData) {
  const me = await getCurrentUser();
  const title = String(formData.get("title") ?? "").trim();
  const memberIds = formData.getAll("memberIds").map(String).filter(Boolean);
  if (!title) return { ok: false as const, error: "Nama group wajib" };
  if (memberIds.length < 2)
    return { ok: false as const, error: "Pilih minimal 2 anggota" };
  const id = await createGroupConversation({
    title,
    memberIds,
    createdBy: me.id
  });
  revalidatePath("/chat");
  redirect(`/chat/${id}`);
}

export async function sendMessageAction(input: {
  conversationId: string;
  body: string;
  attachments?: Array<{
    url: string;
    name: string;
    mime: string;
    size: number;
    kind: "image" | "file";
  }>;
}) {
  const me = await getCurrentUser();
  if (
    !input.body.trim() &&
    (!input.attachments || input.attachments.length === 0)
  ) {
    return { ok: false as const, error: "Pesan kosong" };
  }
  const msg = await sendMessage({
    conversationId: input.conversationId,
    senderId: me.id,
    body: input.body,
    attachments: input.attachments
  });
  revalidatePath(`/chat/${input.conversationId}`);
  revalidatePath("/chat");
  return { ok: true as const, message: msg };
}

export async function markReadAction(conversationId: string) {
  const me = await getCurrentUser();
  await markRead(conversationId, me.id);
  revalidatePath("/chat");
  return { ok: true as const };
}

export async function deleteConversationAction(conversationId: string) {
  const me = await getCurrentUser();
  await deleteConversation(conversationId, me.id);
  revalidatePath("/chat");
  redirect("/chat");
}

export async function switchUserAction(userId: string) {
  cookies().set(CURRENT_USER_COOKIE, userId, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
  revalidatePath("/chat");
  return { ok: true as const };
}

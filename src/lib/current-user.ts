import "server-only";
import { cookies } from "next/headers";
import { getUser, listUsers } from "./chat-repo";
import type { ChatUser } from "./types";

const COOKIE_NAME = "fieldops_uid";
const DEFAULT_ID = "u_admin";

export async function getCurrentUser(): Promise<ChatUser> {
  const jar = cookies();
  const id = jar.get(COOKIE_NAME)?.value || DEFAULT_ID;
  const user = await getUser(id);
  if (user) return user;
  // fallback: pick any user
  const all = await listUsers();
  return (
    (await getUser(DEFAULT_ID)) ??
    all[0] ?? {
      id: DEFAULT_ID,
      name: "Admin",
      email: null,
      role: "admin",
      avatar: null
    }
  );
}

export const CURRENT_USER_COOKIE = COOKIE_NAME;

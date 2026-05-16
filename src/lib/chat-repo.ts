import "server-only";
import { db } from "./db";
import { uid } from "./id";
import { migrate } from "./schema";
import { seedIfEmpty } from "./seed";
import type {
  Attachment,
  ChatUser,
  Conversation,
  Message
} from "./types";

let initPromise: Promise<unknown> | null = null;
async function ensureReady() {
  if (!initPromise) initPromise = seedIfEmpty().then(() => migrate());
  await initPromise;
}

function rowToUser(r: Record<string, unknown>): ChatUser {
  return {
    id: String(r.id),
    name: String(r.name),
    email: (r.email as string) ?? null,
    role: String(r.role ?? "user"),
    avatar: (r.avatar as string) ?? null
  };
}

function rowToAttachment(r: Record<string, unknown>): Attachment {
  return {
    id: String(r.id),
    url: String(r.url),
    name: String(r.name),
    mime: String(r.mime),
    size: Number(r.size ?? 0),
    kind: (String(r.kind ?? "file") as Attachment["kind"]) ?? "file"
  };
}

export async function listUsers(currentUserId?: string): Promise<ChatUser[]> {
  await ensureReady();
  const r = currentUserId
    ? await db.execute({
        sql: `SELECT * FROM users WHERE id != ? ORDER BY name`,
        args: [currentUserId]
      })
    : await db.execute(`SELECT * FROM users ORDER BY name`);
  return r.rows.map((row) => rowToUser(row as Record<string, unknown>));
}

export async function getUser(id: string): Promise<ChatUser | null> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT * FROM users WHERE id = ? LIMIT 1`,
    args: [id]
  });
  if (r.rows.length === 0) return null;
  return rowToUser(r.rows[0] as unknown as Record<string, unknown>);
}

async function getMembers(conversationId: string): Promise<ChatUser[]> {
  const r = await db.execute({
    sql: `SELECT u.* FROM conversation_members m
          INNER JOIN users u ON u.id = m.user_id
          WHERE m.conversation_id = ?`,
    args: [conversationId]
  });
  return r.rows.map((row) => rowToUser(row as Record<string, unknown>));
}

async function getLastMessage(conversationId: string) {
  const r = await db.execute({
    sql: `SELECT m.id, m.body, m.sender_id, u.name as sender_name, m.created_at,
                 (SELECT COUNT(*) FROM attachments a WHERE a.message_id = m.id) as att_count
          FROM messages m
          LEFT JOIN users u ON u.id = m.sender_id
          WHERE m.conversation_id = ?
          ORDER BY m.created_at DESC LIMIT 1`,
    args: [conversationId]
  });
  if (r.rows.length === 0) return null;
  const row = r.rows[0] as unknown as Record<string, unknown>;
  return {
    id: String(row.id),
    body: String(row.body ?? ""),
    senderId: String(row.sender_id),
    senderName: String(row.sender_name ?? "Unknown"),
    createdAt: String(row.created_at),
    hasAttachment: Number(row.att_count ?? 0) > 0
  };
}

async function countUnread(conversationId: string, userId: string) {
  const r = await db.execute({
    sql: `SELECT COUNT(*) as c FROM messages m
          LEFT JOIN conversation_members cm
            ON cm.conversation_id = m.conversation_id AND cm.user_id = ?
          WHERE m.conversation_id = ?
            AND m.sender_id != ?
            AND (cm.last_read_at IS NULL OR m.created_at > cm.last_read_at)`,
    args: [userId, conversationId, userId]
  });
  return Number(r.rows[0]?.c ?? 0);
}

export async function listConversations(
  userId: string
): Promise<Conversation[]> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT c.* FROM conversations c
          INNER JOIN conversation_members m ON m.conversation_id = c.id
          WHERE m.user_id = ?
          ORDER BY COALESCE(c.last_message_at, c.created_at) DESC`,
    args: [userId]
  });

  const out: Conversation[] = [];
  for (const row of r.rows) {
    const r2 = row as unknown as Record<string, unknown>;
    const id = String(r2.id);
    const [members, lastMessage, unread] = await Promise.all([
      getMembers(id),
      getLastMessage(id),
      countUnread(id, userId)
    ]);
    out.push({
      id,
      type: (String(r2.type) as "direct" | "group") ?? "direct",
      title: (r2.title as string) ?? null,
      createdAt: String(r2.created_at),
      lastMessageAt: (r2.last_message_at as string) ?? null,
      members,
      lastMessage,
      unread
    });
  }
  return out;
}

export async function getConversation(
  id: string,
  userId: string
): Promise<Conversation | null> {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT c.* FROM conversations c
          INNER JOIN conversation_members m
            ON m.conversation_id = c.id AND m.user_id = ?
          WHERE c.id = ?
          LIMIT 1`,
    args: [userId, id]
  });
  if (r.rows.length === 0) return null;
  const row = r.rows[0] as unknown as Record<string, unknown>;
  const [members, lastMessage, unread] = await Promise.all([
    getMembers(id),
    getLastMessage(id),
    countUnread(id, userId)
  ]);
  return {
    id,
    type: (String(row.type) as "direct" | "group") ?? "direct",
    title: (row.title as string) ?? null,
    createdAt: String(row.created_at),
    lastMessageAt: (row.last_message_at as string) ?? null,
    members,
    lastMessage,
    unread
  };
}

export async function findDirectConversation(
  a: string,
  b: string
): Promise<string | null> {
  if (a === b) return null;
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT c.id FROM conversations c
          INNER JOIN conversation_members m1 ON m1.conversation_id = c.id AND m1.user_id = ?
          INNER JOIN conversation_members m2 ON m2.conversation_id = c.id AND m2.user_id = ?
          WHERE c.type = 'direct'
          LIMIT 1`,
    args: [a, b]
  });
  if (r.rows.length === 0) return null;
  return String(r.rows[0].id);
}

export async function createDirectConversation(
  a: string,
  b: string
): Promise<string> {
  if (a === b) throw new Error("Tidak bisa chat dengan diri sendiri");
  await ensureReady();
  const existing = await findDirectConversation(a, b);
  if (existing) return existing;
  const id = uid("conv");
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO conversations (id, type, created_by, created_at)
          VALUES (?, 'direct', ?, ?)`,
    args: [id, a, now]
  });
  await db.batch(
    [
      {
        sql: `INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)`,
        args: [id, a]
      },
      {
        sql: `INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)`,
        args: [id, b]
      }
    ],
    "write"
  );
  return id;
}

export async function createGroupConversation(input: {
  title: string;
  memberIds: string[];
  createdBy: string;
}): Promise<string> {
  await ensureReady();
  if (input.memberIds.length < 2) {
    throw new Error("Group minimal butuh 2 anggota");
  }
  const id = uid("conv");
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO conversations (id, type, title, created_by, created_at)
          VALUES (?, 'group', ?, ?, ?)`,
    args: [id, input.title, input.createdBy, now]
  });
  const members = new Set([input.createdBy, ...input.memberIds]);
  await db.batch(
    Array.from(members).map((uid_) => ({
      sql: `INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)`,
      args: [id, uid_] as never
    })),
    "write"
  );
  return id;
}

async function getMessageAttachments(
  messageIds: string[]
): Promise<Map<string, Attachment[]>> {
  if (messageIds.length === 0) return new Map();
  const placeholders = messageIds.map(() => "?").join(",");
  const r = await db.execute({
    sql: `SELECT * FROM attachments WHERE message_id IN (${placeholders})`,
    args: messageIds
  });
  const map = new Map<string, Attachment[]>();
  for (const row of r.rows) {
    const rec = row as unknown as Record<string, unknown>;
    const id = String(rec.message_id);
    const a = rowToAttachment(rec);
    if (!map.has(id)) map.set(id, []);
    map.get(id)!.push(a);
  }
  return map;
}

export async function listMessages(
  conversationId: string,
  userId: string,
  opts?: { since?: string; limit?: number }
): Promise<Message[]> {
  await ensureReady();
  // Verify membership
  const mem = await db.execute({
    sql: `SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ? LIMIT 1`,
    args: [conversationId, userId]
  });
  if (mem.rows.length === 0) throw new Error("Bukan anggota percakapan");

  const where: string[] = ["m.conversation_id = ?"];
  const args: unknown[] = [conversationId];
  if (opts?.since) {
    where.push("m.created_at > ?");
    args.push(opts.since);
  }
  const sql = `SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
               FROM messages m
               LEFT JOIN users u ON u.id = m.sender_id
               WHERE ${where.join(" AND ")}
               ORDER BY m.created_at ASC
               ${opts?.limit ? `LIMIT ${Number(opts.limit)}` : ""}`;
  const r = await db.execute({ sql, args: args as never });
  const messages = r.rows.map((row) => {
    const rec = row as unknown as Record<string, unknown>;
    return {
      id: String(rec.id),
      conversationId: String(rec.conversation_id),
      senderId: String(rec.sender_id),
      senderName: String(rec.sender_name ?? "Unknown"),
      senderAvatar: (rec.sender_avatar as string) ?? null,
      body: String(rec.body ?? ""),
      createdAt: String(rec.created_at),
      attachments: [] as Attachment[]
    } satisfies Message;
  });
  const attMap = await getMessageAttachments(messages.map((m) => m.id));
  messages.forEach((m) => {
    m.attachments = attMap.get(m.id) ?? [];
  });
  return messages;
}

export async function sendMessage(input: {
  conversationId: string;
  senderId: string;
  body: string;
  attachments?: Array<{
    url: string;
    name: string;
    mime: string;
    size: number;
    kind: "image" | "file";
  }>;
}): Promise<Message> {
  await ensureReady();
  if (
    !input.body.trim() &&
    (!input.attachments || input.attachments.length === 0)
  ) {
    throw new Error("Pesan kosong");
  }

  // Verify membership
  const mem = await db.execute({
    sql: `SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ? LIMIT 1`,
    args: [input.conversationId, input.senderId]
  });
  if (mem.rows.length === 0) throw new Error("Bukan anggota percakapan");

  const id = uid("msg");
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO messages (id, conversation_id, sender_id, body, created_at)
          VALUES (?, ?, ?, ?, ?)`,
    args: [id, input.conversationId, input.senderId, input.body.trim(), now]
  });
  if (input.attachments && input.attachments.length > 0) {
    await db.batch(
      input.attachments.map((a) => ({
        sql: `INSERT INTO attachments (id, message_id, url, name, mime, size, kind)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [uid("att"), id, a.url, a.name, a.mime, a.size, a.kind] as never
      })),
      "write"
    );
  }
  await db.execute({
    sql: `UPDATE conversations SET last_message_at = ? WHERE id = ?`,
    args: [now, input.conversationId]
  });

  // Mark sender as read up to this message
  await db.execute({
    sql: `UPDATE conversation_members SET last_read_at = ?
          WHERE conversation_id = ? AND user_id = ?`,
    args: [now, input.conversationId, input.senderId]
  });

  const msg: Message = {
    id,
    conversationId: input.conversationId,
    senderId: input.senderId,
    senderName: "",
    senderAvatar: null,
    body: input.body.trim(),
    createdAt: now,
    attachments: (input.attachments ?? []).map((a) => ({
      id: uid("att"),
      url: a.url,
      name: a.name,
      mime: a.mime,
      size: a.size,
      kind: a.kind
    }))
  };
  // Hydrate sender info
  const sender = await getUser(input.senderId);
  if (sender) {
    msg.senderName = sender.name;
    msg.senderAvatar = sender.avatar;
  }
  return msg;
}

export async function markRead(conversationId: string, userId: string) {
  await ensureReady();
  await db.execute({
    sql: `UPDATE conversation_members SET last_read_at = ?
          WHERE conversation_id = ? AND user_id = ?`,
    args: [new Date().toISOString(), conversationId, userId]
  });
}

export async function totalUnread(userId: string) {
  await ensureReady();
  const r = await db.execute({
    sql: `SELECT COUNT(*) as c FROM messages m
          INNER JOIN conversation_members cm
            ON cm.conversation_id = m.conversation_id AND cm.user_id = ?
          WHERE m.sender_id != ?
            AND (cm.last_read_at IS NULL OR m.created_at > cm.last_read_at)`,
    args: [userId, userId]
  });
  return Number(r.rows[0]?.c ?? 0);
}

export async function deleteConversation(
  conversationId: string,
  userId: string
) {
  await ensureReady();
  // Only the creator can delete (simplified)
  const r = await db.execute({
    sql: `SELECT created_by FROM conversations WHERE id = ?`,
    args: [conversationId]
  });
  if (r.rows.length === 0) throw new Error("Tidak ditemukan");
  if (String(r.rows[0].created_by) !== userId)
    throw new Error("Hanya pembuat yang bisa menghapus");
  await db.execute({
    sql: `DELETE FROM conversations WHERE id = ?`,
    args: [conversationId]
  });
}

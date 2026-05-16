"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCheck,
  File as FileIcon,
  ImagePlus,
  Paperclip,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X
} from "lucide-react";
import { cn, formatRelative, formatTime } from "@/lib/utils";
import {
  createGroupAction,
  deleteConversationAction,
  sendMessageAction,
  startDirectChatAction
} from "./actions";
import type {
  ChatUser,
  Conversation,
  Message
} from "@/lib/types";

type Props = {
  currentUser: ChatUser;
  conversations: Conversation[];
  otherUsers: ChatUser[];
  activeId: string | null;
  activeConversation?: Conversation;
  initialMessages?: Message[];
};

export default function ChatLayout({
  currentUser,
  conversations,
  otherUsers,
  activeId,
  activeConversation,
  initialMessages
}: Props) {
  const [showNew, setShowNew] = useState(false);

  return (
    <div className="card overflow-hidden">
      <div className="grid h-[calc(100vh-13rem)] grid-cols-1 md:grid-cols-[300px_1fr] md:h-[calc(100vh-12rem)]">
        {/* Sidebar */}
        <aside
          className={cn(
            "flex min-h-0 flex-col border-r border-slate-200",
            activeId ? "hidden md:flex" : "flex"
          )}
        >
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            currentUser={currentUser}
            onNew={() => setShowNew(true)}
          />
        </aside>

        {/* Main */}
        <section
          className={cn(
            "flex min-h-0 flex-col bg-slate-50/30",
            !activeId && "hidden md:flex"
          )}
        >
          {activeId && activeConversation ? (
            <ConversationPanel
              currentUser={currentUser}
              conversation={activeConversation}
              initialMessages={initialMessages ?? []}
            />
          ) : (
            <EmptyChatState
              onNew={() => setShowNew(true)}
              hasConversations={conversations.length > 0}
            />
          )}
        </section>
      </div>

      {showNew && (
        <NewChatModal
          users={otherUsers}
          onClose={() => setShowNew(false)}
        />
      )}
    </div>
  );
}

function ConversationList({
  conversations,
  activeId,
  currentUser,
  onNew
}: {
  conversations: Conversation[];
  activeId: string | null;
  currentUser: ChatUser;
  onNew: () => void;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((c) => {
      const title = displayTitle(c, currentUser.id).toLowerCase();
      const lastBody = (c.lastMessage?.body ?? "").toLowerCase();
      return title.includes(term) || lastBody.includes(term);
    });
  }, [conversations, q, currentUser.id]);

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5">
        <p className="text-sm font-semibold">Percakapan</p>
        <button
          onClick={onNew}
          aria-label="Mulai chat baru"
          className="rounded-full bg-brand-50 p-1.5 text-brand-600 hover:bg-brand-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="border-b border-slate-100 px-3 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari percakapan..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto py-1">
        {filtered.length === 0 ? (
          <li className="px-4 py-8 text-center text-xs text-slate-500">
            {q
              ? "Tidak ada hasil"
              : "Belum ada percakapan. Klik + untuk memulai."}
          </li>
        ) : (
          filtered.map((c) => (
            <ConversationItem
              key={c.id}
              conv={c}
              active={c.id === activeId}
              currentUserId={currentUser.id}
            />
          ))
        )}
      </ul>
    </>
  );
}

function ConversationItem({
  conv,
  active,
  currentUserId
}: {
  conv: Conversation;
  active: boolean;
  currentUserId: string;
}) {
  const title = displayTitle(conv, currentUserId);
  const avatar = displayAvatar(conv, currentUserId);
  const lastTime = conv.lastMessage?.createdAt ?? conv.createdAt;
  const isUnread = conv.unread > 0;
  return (
    <li>
      <Link
        href={`/chat/${conv.id}`}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 transition",
          active ? "bg-brand-50" : "hover:bg-slate-50"
        )}
      >
        <div className="relative shrink-0">
          {avatar ? (
            <img
              src={avatar}
              alt={`Avatar ${title}`}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              {conv.type === "group" ? (
                <Users className="h-5 w-5" />
              ) : (
                <span className="text-sm font-semibold">
                  {title.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
          )}
          {conv.type === "group" && (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-[9px] font-bold text-white">
              {conv.members.length}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p
              className={cn(
                "truncate text-sm",
                isUnread ? "font-bold" : "font-medium"
              )}
            >
              {title}
            </p>
            <span className="shrink-0 text-[10px] text-slate-400">
              {formatRelative(lastTime)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs text-slate-500">
              {previewLastMessage(conv, currentUserId)}
            </p>
            {isUnread && (
              <span className="ml-2 flex min-w-[18px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-semibold text-white">
                {conv.unread > 99 ? "99+" : conv.unread}
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}

function previewLastMessage(c: Conversation, currentUserId: string) {
  if (!c.lastMessage) return "Belum ada pesan";
  const prefix =
    c.lastMessage.senderId === currentUserId
      ? "Anda: "
      : c.type === "group"
      ? `${c.lastMessage.senderName.split(" ")[0]}: `
      : "";
  if (!c.lastMessage.body) {
    return `${prefix}${c.lastMessage.hasAttachment ? "📎 lampiran" : "(kosong)"}`;
  }
  return `${prefix}${c.lastMessage.body}`;
}

function displayTitle(c: Conversation, currentUserId: string) {
  if (c.type === "group") return c.title ?? "Group";
  const other = c.members.find((m) => m.id !== currentUserId);
  return other?.name ?? "Direct chat";
}

function displayAvatar(c: Conversation, currentUserId: string) {
  if (c.type === "group") return null;
  const other = c.members.find((m) => m.id !== currentUserId);
  return other?.avatar ?? null;
}

type LocalAttachment = {
  url: string;
  name: string;
  mime: string;
  size: number;
  kind: "image" | "file";
};

type LocalMessage = Message & { pending?: boolean; failed?: boolean };

function ConversationPanel({
  currentUser,
  conversation,
  initialMessages
}: {
  currentUser: ChatUser;
  conversation: Conversation;
  initialMessages: Message[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<LocalMessage[]>(initialMessages);
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset when conversation changes
  useEffect(() => {
    setMessages(initialMessages);
  }, [conversation.id, initialMessages]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  // Polling for new messages every 4s
  useEffect(() => {
    const id = setInterval(async () => {
      const last = messages[messages.length - 1];
      const since = last?.createdAt;
      try {
        const url = since
          ? `/api/chat/conversations/${conversation.id}/messages?since=${encodeURIComponent(since)}`
          : `/api/chat/conversations/${conversation.id}/messages`;
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) return;
        const json = (await r.json()) as { data: Message[] };
        if (json.data.length > 0) {
          setMessages((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            const fresh = json.data.filter((m) => !seen.has(m.id));
            return fresh.length > 0 ? [...prev, ...fresh] : prev;
          });
          // Mark as read in background
          fetch(`/api/chat/conversations/${conversation.id}/read`, {
            method: "POST"
          }).catch(() => {});
        }
      } catch {
        // ignore network errors
      }
    }, 4000);
    return () => clearInterval(id);
  }, [conversation.id, messages]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("file", f));
      const r = await fetch("/api/uploads", { method: "POST", body: fd });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setError(j.error ?? "Gagal upload");
        return;
      }
      const json = (await r.json()) as { data: LocalAttachment[] };
      setAttachments((cur) => [...cur, ...json.data]);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removeAttachment(idx: number) {
    setAttachments((cur) => cur.filter((_, i) => i !== idx));
  }

  function send() {
    setError(null);
    const text = body.trim();
    if (!text && attachments.length === 0) return;

    const tempId = `tmp_${Date.now()}`;
    const optimistic: LocalMessage = {
      id: tempId,
      conversationId: conversation.id,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      body: text,
      createdAt: new Date().toISOString(),
      attachments: attachments.map((a, i) => ({
        id: `tmp_att_${i}`,
        ...a
      })),
      pending: true
    };
    setMessages((prev) => [...prev, optimistic]);
    setBody("");
    const sendingAttachments = attachments;
    setAttachments([]);

    startTransition(async () => {
      const r = await sendMessageAction({
        conversationId: conversation.id,
        body: text,
        attachments: sendingAttachments
      });
      if (!r.ok) {
        setError(r.error ?? "Gagal mengirim pesan");
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, failed: true, pending: false } : m))
        );
        // Restore inputs to retry
        setBody(text);
        setAttachments(sendingAttachments);
        return;
      }
      // Replace optimistic with server message
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? r.message : m))
      );
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("Hapus percakapan ini?")) return;
    startTransition(async () => {
      try {
        await deleteConversationAction(conversation.id);
      } catch {
        setError(
          "Tidak bisa menghapus. Hanya pembuat percakapan yang bisa menghapus."
        );
      }
    });
  }

  const title = displayTitle(conversation, currentUser.id);
  const avatar = displayAvatar(conversation, currentUser.id);

  return (
    <>
      {/* Panel header */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
        <Link
          href="/chat"
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 md:hidden"
          aria-label="Kembali"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        {avatar ? (
          <img
            src={avatar}
            alt={`Avatar ${title}`}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            {conversation.type === "group" ? (
              <Users className="h-4 w-4" />
            ) : (
              <span className="text-sm font-semibold">
                {title.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-slate-500">
            {conversation.type === "group"
              ? `${conversation.members.length} anggota`
              : "Direct"}
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label="Hapus percakapan"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-5"
      >
        {messages.length === 0 ? (
          <div className="grid h-full place-items-center">
            <p className="rounded-2xl bg-slate-100 px-4 py-2 text-xs text-slate-500">
              Belum ada pesan. Mulai percakapan dengan mengirim pesan pertama.
            </p>
          </div>
        ) : (
          messages.map((m, i) => {
            const mine = m.senderId === currentUser.id;
            const prev = messages[i - 1];
            const showAvatar =
              !mine && (!prev || prev.senderId !== m.senderId);
            const showName =
              !mine &&
              conversation.type === "group" &&
              (!prev || prev.senderId !== m.senderId);
            return (
              <MessageBubble
                key={m.id}
                msg={m}
                mine={mine}
                showAvatar={showAvatar}
                showName={showName}
              />
            );
          })
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 bg-white px-3 py-3 sm:px-4">
        {error && (
          <div className="mb-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((a, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
              >
                {a.kind === "image" ? (
                  <img
                    src={a.url}
                    alt={a.name}
                    className="h-6 w-6 rounded object-cover"
                  />
                ) : (
                  <FileIcon className="h-4 w-4 text-slate-400" />
                )}
                <span className="max-w-[140px] truncate font-medium">
                  {a.name}
                </span>
                <button
                  onClick={() => removeAttachment(i)}
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            aria-label="Lampirkan file"
            title="Lampirkan file"
          >
            {uploading ? (
              <ImagePlus className="h-4 w-4 animate-pulse" />
            ) : (
              <Paperclip className="h-4 w-4" />
            )}
          </button>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Tulis pesan, Enter untuk kirim..."
            className="max-h-32 flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
          <button
            onClick={send}
            disabled={
              pending ||
              uploading ||
              (!body.trim() && attachments.length === 0)
            }
            className="rounded-xl bg-brand-600 p-2.5 text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Kirim"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

function MessageBubble({
  msg,
  mine,
  showAvatar,
  showName
}: {
  msg: LocalMessage;
  mine: boolean;
  showAvatar: boolean;
  showName: boolean;
}) {
  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      {showAvatar && msg.senderAvatar ? (
        <img
          src={msg.senderAvatar}
          alt={`Avatar ${msg.senderName}`}
          className="h-7 w-7 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className={cn("h-7 w-7 shrink-0", !showAvatar && "invisible")} />
      )}
      <div className="flex max-w-[85%] flex-col gap-1 sm:max-w-[70%]">
        {showName && (
          <span className="px-2 text-[11px] font-medium text-slate-500">
            {msg.senderName}
          </span>
        )}
        {msg.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {msg.attachments.map((a) =>
              a.kind === "image" ? (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <img
                    src={a.url}
                    alt={a.name}
                    className="max-h-64 w-full max-w-[260px] object-cover"
                  />
                </a>
              ) : (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex max-w-[260px] items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 text-xs hover:bg-slate-50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FileIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{a.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {(a.size / 1024).toFixed(0)} KB · {a.mime || "file"}
                    </p>
                  </div>
                </a>
              )
            )}
          </div>
        )}
        {msg.body && (
          <div
            className={cn(
              "rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm",
              mine
                ? "rounded-br-sm bg-brand-600 text-white"
                : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
            )}
          >
            <p className="whitespace-pre-wrap break-words">{msg.body}</p>
          </div>
        )}
        <div
          className={cn(
            "flex items-center gap-1 px-1 text-[10px]",
            mine ? "justify-end text-slate-400" : "text-slate-400"
          )}
        >
          <span>{formatTime(msg.createdAt)}</span>
          {mine && msg.pending && <span>· terkirim...</span>}
          {mine && msg.failed && (
            <span className="text-rose-500">· gagal</span>
          )}
          {mine && !msg.pending && !msg.failed && (
            <CheckCheck className="h-3 w-3" />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChatState({
  onNew,
  hasConversations
}: {
  onNew: () => void;
  hasConversations: boolean;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl brand-bar text-white shadow-md">
        <Users className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-semibold">
        {hasConversations
          ? "Pilih percakapan"
          : "Belum ada percakapan"}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {hasConversations
          ? "Pilih percakapan dari sidebar atau mulai chat baru."
          : "Mulai chat dengan teknisi atau admin lain untuk koordinasi tim."}
      </p>
      <button onClick={onNew} className="btn-primary mt-5">
        <Plus className="h-4 w-4" />
        Chat Baru
      </button>
    </div>
  );
}

function NewChatModal({
  users,
  onClose
}: {
  users: ChatUser[];
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"direct" | "group">("direct");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        (u.email ?? "").toLowerCase().includes(term)
    );
  }, [users, q]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 fade-enter"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Mulai Chat Baru</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 inline-flex w-full rounded-xl border border-slate-200 bg-white p-1">
          <button
            onClick={() => setTab("direct")}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition",
              tab === "direct"
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            )}
          >
            Direct
          </button>
          <button
            onClick={() => setTab("group")}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition",
              tab === "group"
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            )}
          >
            Group
          </button>
        </div>

        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari user..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
        </div>

        {tab === "direct" ? (
          <DirectPicker users={filtered} onClose={onClose} />
        ) : (
          <GroupPicker users={filtered} onClose={onClose} />
        )}
      </div>
    </div>
  );
}

function DirectPicker({
  users,
  onClose
}: {
  users: ChatUser[];
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function pick(id: string) {
    setError(null);
    startTransition(async () => {
      try {
        await startDirectChatAction(id);
        onClose();
      } catch {
        setError("Gagal memulai chat");
      }
    });
  }

  return (
    <>
      {error && (
        <div className="mb-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
          {error}
        </div>
      )}
      <ul className="max-h-72 space-y-1 overflow-y-auto">
        {users.length === 0 && (
          <li className="rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-500">
            Tidak ada user
          </li>
        )}
        {users.map((u) => (
          <li key={u.id}>
            <button
              onClick={() => pick(u.id)}
              disabled={pending}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-2 text-left transition hover:border-brand-200 hover:bg-brand-50/40 disabled:opacity-50"
            >
              {u.avatar ? (
                <img
                  src={u.avatar}
                  alt={`Avatar ${u.name}`}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span className="text-xs font-semibold">
                    {u.name.slice(0, 1).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.name}</p>
                <p className="truncate text-xs text-slate-500">{u.role}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function GroupPicker({
  users,
  onClose
}: {
  users: ChatUser[];
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function submit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        const r = await createGroupAction(formData);
        if (r && !r.ok) setError(r.error ?? "Gagal membuat group");
        else onClose();
      } catch {
        // server action redirects on success → onClose is fine
        onClose();
      }
    });
  }

  return (
    <form action={submit}>
      <input
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nama group"
        className="input mb-3"
        required
      />
      {error && (
        <div className="mb-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
          {error}
        </div>
      )}
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Pilih anggota ({selected.size})
      </p>
      <ul className="mb-3 max-h-60 space-y-1 overflow-y-auto">
        {users.map((u) => {
          const checked = selected.has(u.id);
          return (
            <li key={u.id}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border p-2 transition",
                  checked
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                <input
                  type="checkbox"
                  name="memberIds"
                  value={u.id}
                  checked={checked}
                  onChange={() => toggle(u.id)}
                  className="h-4 w-4 accent-brand-600"
                />
                {u.avatar ? (
                  <img
                    src={u.avatar}
                    alt={`Avatar ${u.name}`}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <span className="text-xs font-semibold">
                      {u.name.slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.role}</p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-secondary">
          Batal
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={pending || !title.trim() || selected.size < 2}
        >
          {pending ? "Membuat..." : "Buat Group"}
        </button>
      </div>
    </form>
  );
}

import PageHeader from "@/components/ui/PageHeader";
import {
  getConversation,
  listConversations,
  listMessages,
  listUsers,
  markRead
} from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";
import { notFound } from "next/navigation";
import ChatLayout from "../ChatLayout";

export const dynamic = "force-dynamic";

export default async function ChatThreadPage({
  params
}: {
  params: { id: string };
}) {
  const me = await getCurrentUser();
  const conv = await getConversation(params.id, me.id);
  if (!conv) notFound();

  await markRead(params.id, me.id);
  const [conversations, messages, otherUsers] = await Promise.all([
    listConversations(me.id),
    listMessages(params.id, me.id, { limit: 200 }),
    listUsers(me.id)
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Chat"
        description="Komunikasi tim dispatcher dan teknisi."
      />
      <ChatLayout
        currentUser={me}
        conversations={conversations}
        otherUsers={otherUsers}
        activeId={params.id}
        activeConversation={conv}
        initialMessages={messages}
      />
    </div>
  );
}

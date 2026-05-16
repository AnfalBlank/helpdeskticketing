import PageHeader from "@/components/ui/PageHeader";
import { listConversations, listUsers } from "@/lib/chat-repo";
import { getCurrentUser } from "@/lib/current-user";
import ChatLayout from "./ChatLayout";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const me = await getCurrentUser();
  const [conversations, otherUsers] = await Promise.all([
    listConversations(me.id),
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
        activeId={null}
      />
    </div>
  );
}

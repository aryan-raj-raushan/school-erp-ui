"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, MessagesSquare } from "lucide-react";
import {
  Button,
  ConversationLayout,
  ConversationListItem,
  EmptyState,
  MessageBubble,
  Spinner,
} from "@/components/ui";
import { MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";
import type { MessagesState } from "@/hooks/useMessages";
import type { Conversation, Thread } from "@/services/messages.service";
import { MessageComposer } from "./MessageComposer";
import { UnreadBadge } from "./UnreadBadge";

type Side = "staff" | "parent";

interface MessagesViewProps {
  side: Side;
  state: MessagesState;
  canReply?: (conversation: Conversation) => boolean;
  className?: string;
}

function heading(conversation: Conversation, side: Side): { title: string; subtitle: string } {
  if (side === "parent") {
    return {
      title: conversation.staff_name ?? PAGE.office,
      subtitle: conversation.staff_name ? "Class teacher" : "Fees, admission, transport and more",
    };
  }
  return {
    title: `${conversation.parent_name} (${conversation.parent_relation.toLowerCase()})`,
    subtitle: [conversation.student_name, conversation.class_label, !conversation.staff_id && "To office"]
      .filter(Boolean)
      .join(" · "),
  };
}

function shortTime(value: string): string {
  const date = new Date(value);
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday
    ? date.toLocaleTimeString("en-IN", { timeStyle: "short" })
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function MessageList({ thread, side }: { thread: Thread; side: Side }) {
  const endRef = useRef<HTMLDivElement>(null);
  const count = thread.messages.length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [count]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
      {thread.messages.map((message) => (
        <MessageBubble
          key={message.id}
          mine={message.from_parent === (side === "parent")}
          sender={message.sender_name}
          time={new Date(message.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        >
          {message.body}
        </MessageBubble>
      ))}
      <div ref={endRef} />
    </div>
  );
}

/** Conversation list and open thread; side by side on wide screens, one at a time on phones. */
export function MessagesView({ side, state, canReply, className }: MessagesViewProps) {
  const { conversations, isLoading, selectedId, thread, isSending, select, close, reply } = state;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={<MessagesSquare size={28} />}
        title={PAGE.empty}
        description={side === "staff" ? PAGE.emptyStaffHint : PAGE.emptyParentHint}
      />
    );
  }

  const open = thread && heading(thread.conversation, side);
  const mayReply = !!thread && (!canReply || canReply(thread.conversation));

  return (
    <ConversationLayout
      className={className}
      isOpen={!!selectedId}
      list={conversations.map((conversation) => (
        <ConversationListItem
          key={conversation.id}
          {...heading(conversation, side)}
          preview={conversation.last_message}
          time={shortTime(conversation.last_message_at)}
          unread={conversation.unread_count > 0}
          selected={conversation.id === selectedId}
          badge={<UnreadBadge count={conversation.unread_count} />}
          onSelect={() => select(conversation.id)}
        />
      ))}
    >
      {!selectedId ? (
        <p className="m-auto text-sm text-muted-foreground">{PAGE.pick}</p>
      ) : !thread || !open ? (
        <div className="m-auto">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <Button variant="ghost" size="icon-sm" aria-label={PAGE.back} className="md:hidden" onClick={close}>
              <ArrowLeft size={18} />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{open.title}</p>
              <p className="truncate text-xs text-muted-foreground">{open.subtitle}</p>
            </div>
          </div>
          <MessageList thread={thread} side={side} />
          {side === "parent" && !thread.conversation.accepts_replies ? (
            <p className="border-t border-border p-4 text-center text-sm text-muted-foreground">{PAGE.closed}</p>
          ) : (
            mayReply && <MessageComposer key={thread.conversation.id} isSending={isSending} onSend={reply} />
          )}
        </>
      )}
    </ConversationLayout>
  );
}

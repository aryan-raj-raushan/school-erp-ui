"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { Button, Div, H1 } from "@/components/ui";
import { MessagesView } from "@/components/messages/MessagesView";
import { NewMessageModal } from "@/components/messages/NewMessageModal";
import { MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";
import { useSchoolContacts } from "@/hooks/useMessageContacts";
import { useParentMessages } from "@/hooks/useMessages";

export default function ParentMessagesPage() {
  const state = useParentMessages();
  const contacts = useSchoolContacts();
  const [isWriting, setIsWriting] = useState(false);

  return (
    <Div type="col" gap="lg" className="p-4 sm:p-6">
      <Div type="row" justify="between" align="center">
        <H1 className="text-2xl font-bold">{PAGE.title}</H1>
        <Button size="sm" disabled={!contacts.length} onClick={() => setIsWriting(true)}>
          <PenLine size={14} /> {PAGE.newMessage}
        </Button>
      </Div>
      <MessagesView side="parent" state={state} className="h-[calc(100dvh-260px)] min-h-80" />
      {isWriting && (
        <NewMessageModal
          contacts={contacts}
          isSending={state.isSending}
          onClose={() => setIsWriting(false)}
          onSend={state.start}
        />
      )}
    </Div>
  );
}

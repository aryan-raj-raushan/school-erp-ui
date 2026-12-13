"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { PageCol, PageHeader } from "@/components/ui";
import { MessagesView } from "@/components/messages/MessagesView";
import { WriteToParentModal } from "@/components/messages/WriteToParentModal";
import { MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { useIsMobile } from "@/hooks/use-mobile";
import { useClassRestricted } from "@/hooks/useClassRestricted";
import { useStaffMessages } from "@/hooks/useMessages";
import { usePermissions } from "@/hooks/usePermissions";

export default function MessagesPage() {
  const state = useStaffMessages();
  const isMobile = useIsMobile();
  const [isWriting, setIsWriting] = useState(false);
  const isClassRestricted = useClassRestricted();
  const speaksForOffice = usePermissions().can(PERMISSIONS.communications.create);

  return (
    <PageCol>
      <PageHeader
        title={PAGE.title}
        subtitle={PAGE.staffSubtitle}
        actions={[
          {
            label: PAGE.newMessage,
            icon: <PenLine size={14} />,
            hidden: (isMobile && !!state.selectedId) || (!isClassRestricted && !speaksForOffice),
            onClick: () => setIsWriting(true),
          },
        ]}
      />
      <MessagesView
        side="staff"
        state={state}
        canReply={(conversation) => !!conversation.staff_id || speaksForOffice}
        className="h-[calc(100dvh-220px)] min-h-96"
      />
      {isWriting && (
        <WriteToParentModal isSending={state.isSending} onClose={() => setIsWriting(false)} onSend={state.start} />
      )}
    </PageCol>
  );
}

"use client";

import { Input } from "@/components/ui";
import { MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";
import { useParentSearch } from "@/hooks/useMessageContacts";
import { NewMessageModal } from "./NewMessageModal";

interface WriteToParentModalProps {
  isSending: boolean;
  onClose: () => void;
  onSend: (contactId: string, body: string) => Promise<boolean>;
}

export function WriteToParentModal(props: WriteToParentModalProps) {
  const { search, setSearch, contacts, isDone } = useParentSearch();

  return (
    <NewMessageModal
      {...props}
      contacts={contacts}
      emptyText={isDone ? PAGE.form.noMatch : undefined}
      finder={
        <Input
          type="search"
          value={search}
          placeholder={PAGE.form.search}
          aria-label={PAGE.form.search}
          onChange={(e) => setSearch(e.target.value)}
        />
      }
    />
  );
}

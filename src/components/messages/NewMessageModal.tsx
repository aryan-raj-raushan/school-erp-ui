"use client";

import { useState } from "react";
import { Button, Div, FormField, ModalFooter, OptionCard, ResponsiveModalContainer, Textarea } from "@/components/ui";
import { MESSAGE_MAX_LENGTH, MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";
import type { MessageContact } from "@/services/messages.service";

interface NewMessageModalProps {
  contacts: MessageContact[];
  isSending: boolean;
  onClose: () => void;
  onSend: (contactId: string, body: string) => Promise<boolean>;
  /** Shown above the contacts, e.g. a search box. */
  finder?: React.ReactNode;
  emptyText?: string;
}

/** Mounted only while open, so every new message starts empty. */
export function NewMessageModal({ contacts, isSending, onClose, onSend, finder, emptyText }: NewMessageModalProps) {
  const [contact, setContact] = useState<MessageContact | null>(null);
  const [body, setBody] = useState("");
  const text = body.trim();

  async function send() {
    if (contact && (await onSend(contact.id, text))) onClose();
  }

  // A search may no longer list the person already chosen, who still has to stay visible.
  const listed = contact && !contacts.some((c) => c.id === contact.id) ? [contact, ...contacts] : contacts;

  return (
    <ResponsiveModalContainer isOpen onClose={onClose} title={PAGE.newMessage}>
      <Div type="col" gap="md" className="px-4 py-4">
        <FormField label={PAGE.form.to} required>
          <Div type="col" gap="sm">
            {finder}
            <div className="flex max-h-56 flex-col gap-2 overflow-y-auto" role="radiogroup" aria-label={PAGE.form.to}>
              {listed.map((option) => (
                <OptionCard
                  key={option.id}
                  title={option.name}
                  description={option.description}
                  checked={option.id === contact?.id}
                  onSelect={() => setContact(option)}
                />
              ))}
              {listed.length === 0 && emptyText && <p className="text-sm text-muted-foreground">{emptyText}</p>}
            </div>
          </Div>
        </FormField>
        <FormField label={PAGE.form.message} required>
          <Textarea rows={4} value={body} maxLength={MESSAGE_MAX_LENGTH} onChange={(e) => setBody(e.target.value)} />
        </FormField>
      </Div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>{PAGE.form.cancel}</Button>
        <Button disabled={!contact || !text} loading={isSending} onClick={send}>{PAGE.send}</Button>
      </ModalFooter>
    </ResponsiveModalContainer>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { THREAD_REFRESH_MS } from '@/constants/messages.constants';
import { errorMessage } from '@/lib/api-error';
import {
  ParentMessages,
  StaffMessages,
  type Conversation,
  type MessagesApi,
  type Thread,
} from '@/services/messages.service';

export type MessagesState = ReturnType<typeof useMessages>;

export const useStaffMessages = () => useMessages(StaffMessages);
export const useParentMessages = () => useMessages(ParentMessages);

function useMessages(api: MessagesApi) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [thread, setThread] = useState<Thread | null>(null);
  const [isSending, setIsSending] = useState(false);

  const refreshList = useCallback(async () => setConversations(await api.list()), [api]);

  useEffect(() => {
    refreshList()
      .catch((err) => toast.error(errorMessage(err, 'Failed to load messages')))
      .finally(() => setIsLoading(false));
  }, [refreshList]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    const load = async () => {
      const opened = await api.open(selectedId);
      if (!active) return;
      setThread(opened);
      await refreshList();
    };
    load().catch((err) => active && toast.error(errorMessage(err, 'Failed to open the conversation')));
    // A missed refresh is made up by the next one, so it is not worth interrupting the reader.
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load().catch(() => undefined);
    }, THREAD_REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [api, selectedId, refreshList]);

  function close() {
    setSelectedId(null);
    setThread(null);
  }

  function select(id: string) {
    if (id === selectedId) return;
    setThread(null);
    setSelectedId(id);
  }

  /** Resolves to whether the message went out, so the composer knows if it may clear itself. */
  async function deliver(send: () => Promise<Thread>): Promise<boolean> {
    setIsSending(true);
    try {
      const updated = await send();
      setThread(updated);
      setSelectedId(updated.conversation.id);
      await refreshList();
      return true;
    } catch (err) {
      toast.error(errorMessage(err, 'Message not sent'));
      return false;
    } finally {
      setIsSending(false);
    }
  }

  return {
    conversations,
    isLoading,
    selectedId,
    thread: thread?.conversation.id === selectedId ? thread : null,
    isSending,
    select,
    close,
    reply: (body: string) => (selectedId ? deliver(() => api.reply(selectedId, body)) : Promise.resolve(false)),
    start: (contactId: string, body: string) => deliver(() => api.start(contactId, body)),
  };
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PERMISSIONS } from '@/constants/permissions.registry';
import type { NoticeAudience } from '@/constants/notices.constants';
import { errorMessage } from '@/lib/api-error';
import { NotificationsService, type NotificationItem, type SentNotice } from '@/services/notifications.service';
import { useAcademicClassSection } from './useAcademicClassSection';
import { useClassRestricted } from './useClassRestricted';
import { usePermissions } from './usePermissions';

export type NoticesTab = 'received' | 'sent';

export function useNotices() {
  const canSend = usePermissions().can(PERMISSIONS.communications.create);
  const isClassRestricted = useClassRestricted();
  const defaultAudience: NoticeAudience = isClassRestricted ? 'CLASS' : 'PARENT';
  const placement = useAcademicClassSection();

  const [tab, setTab] = useState<NoticesTab>(canSend ? 'sent' : 'received');
  const [received, setReceived] = useState<NotificationItem[]>([]);
  const [sent, setSent] = useState<SentNotice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [audience, setAudience] = useState<NoticeAudience>(defaultAudience);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const fetchNotices = useCallback(async () => {
    try {
      const [receivedItems, sentItems] = await Promise.all([
        NotificationsService.list(),
        canSend ? NotificationsService.listSent() : [],
      ]);
      setReceived(receivedItems);
      setSent(sentItems);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to load notices'));
    } finally {
      setIsLoading(false);
    }
  }, [canSend]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  function openForm() {
    setAudience(defaultAudience);
    setTitle('');
    setMessage('');
    placement.handleClassChange('');
    setIsFormOpen(true);
  }

  // A class teacher speaks for their own section only, so they have to name it.
  const isSectionMissing = isClassRestricted && !placement.selectedSectionId;
  const canSubmit =
    !!title.trim() &&
    !!message.trim() &&
    (audience !== 'CLASS' || (!!placement.selectedClassId && !isSectionMissing));

  async function send() {
    setIsSending(true);
    try {
      await NotificationsService.send({
        title: title.trim(),
        message: message.trim(),
        recipient_role: audience === 'STAFF' ? 'STAFF' : 'PARENT',
        ...(audience === 'CLASS' && {
          class_id: placement.selectedClassId,
          section_id: placement.selectedSectionId || undefined,
        }),
      });
      toast.success('Notice sent');
      setIsFormOpen(false);
      setTab('sent');
      await fetchNotices();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to send notice'));
    } finally {
      setIsSending(false);
    }
  }

  async function remove(id: string) {
    try {
      await NotificationsService.remove(id);
      toast.success('Notice deleted');
      await fetchNotices();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to delete notice'));
    }
  }

  async function markRead(id: string) {
    try {
      await NotificationsService.markRead(id);
      await fetchNotices();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to mark as read'));
    }
  }

  async function markAllRead() {
    try {
      await NotificationsService.markAllRead();
      await fetchNotices();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to mark as read'));
    }
  }

  return {
    canSend, isClassRestricted, placement,
    tab, setTab, received, sent, isLoading,
    isFormOpen, openForm, closeForm: () => setIsFormOpen(false),
    audience, setAudience, title, setTitle, message, setMessage,
    canSubmit, isSending, send, remove, markRead, markAllRead,
  };
}

import type { SentNotice } from '@/services/notifications.service';

export type NoticeAudience = 'PARENT' | 'CLASS' | 'STAFF';

export const NOTICE_AUDIENCES: { value: NoticeAudience; label: string }[] = [
  { value: 'PARENT', label: 'All parents' },
  { value: 'CLASS', label: 'Parents of a class' },
  { value: 'STAFF', label: 'All staff' },
];

export const NOTICES_PAGE = {
  title: 'Notices',
  subtitle: 'Notices appear in the parent portal and on this page for staff',
  send: 'Send Notice',
  received: 'Received',
  sent: 'Sent',
  emptyReceived: 'No notices yet',
  emptySent: 'You have not sent any notices',
  markAllRead: 'Mark all read',
  form: {
    audience: 'Send to',
    class: 'Class',
    section: 'Section',
    allSections: 'All sections',
    title: 'Title',
    message: 'Message',
    cancel: 'Cancel',
  },
} as const;

export function noticeAudienceLabel(notice: SentNotice): string {
  if (notice.class_name) return `Parents of ${[notice.class_name, notice.section_name].filter(Boolean).join(' ')}`;
  return NOTICE_AUDIENCES.find((a) => a.value === notice.recipient_role)?.label ?? 'One person';
}

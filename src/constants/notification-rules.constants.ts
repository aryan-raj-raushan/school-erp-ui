import type { NotificationChannel, NotificationEvent } from '@/types';

interface NotificationEventInfo {
  event: NotificationEvent;
  label: string;
  /** Whom the "staff" switch reaches for this event */
  staffHint: string;
}

export const NOTIFICATION_EVENTS: NotificationEventInfo[] = [
  { event: 'ABSENT', label: 'Student absent', staffHint: 'Class teacher' },
  { event: 'LATE', label: 'Student late', staffHint: 'Class teacher' },
  { event: 'HOLIDAY', label: 'Holiday added', staffHint: 'All staff' },
  { event: 'LEAVE_APPROVED', label: 'Leave approved', staffHint: 'Class teacher or applicant' },
  { event: 'LEAVE_REJECTED', label: 'Leave rejected', staffHint: 'Class teacher or applicant' },
  { event: 'EARLY_EXIT', label: 'Early exit approved', staffHint: 'Class teacher' },
  { event: 'MISSING_PUNCH', label: 'No exit tap by 7 PM', staffHint: 'Class teacher' },
  { event: 'GATE_PASS_APPROVED', label: 'Gate pass approved', staffHint: 'Class teacher' },
];

export const NOTIFICATION_CHANNEL_OPTIONS: { value: NotificationChannel; label: string }[] = [
  { value: 'PUSH', label: 'In the app' },
  { value: 'EMAIL', label: 'App + email' },
];

export const NOTIFICATION_RULES_PAGE = {
  title: 'Notification Rules',
  subtitle: 'Alerts are sent by themselves and appear under Notices in the parent portal and the staff app',
  saved: 'Changes are saved immediately.',
} as const;

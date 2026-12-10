export const SCHOOL_STATUS_PATH = '/school-status/';

export const schoolStatusUrl = (token: string) =>
  `${typeof window === 'undefined' ? '' : window.location.origin}${SCHOOL_STATUS_PATH}?token=${encodeURIComponent(token)}`;

export const SCHOOL_STATUS_PAGE = {
  title: 'School status',
  loading: 'Loading status…',
  invalid: 'This status link is invalid or has been revoked.',
  missingToken: 'This page needs a status link. Ask your account manager for one.',
  subscription: 'Subscription',
  noSubscription: 'No subscription yet',
  plan: 'Plan',
  started: 'Started',
  ends: 'Ends',
  daysLeft: (days: number) => (days === 1 ? '1 day left' : `${days} days left`),
  ended: 'Ended',
  students: 'Active students',
  staff: 'Active staff',
  accountActive: 'Account active',
  accountInactive: 'Account inactive',
  updated: (time: string) => `Updated ${time}`,
  trialLabel: 'Free trial',
} as const;

export const SCHOOL_STATUS_LINK_DIALOG = {
  action: 'Status link',
  title: (school: string) => `Status link — ${school}`,
  description:
    'Anyone with this link can see the school’s subscription status and its active student and staff counts, without signing in. No other data is shown.',
  none: 'No link has been created for this school yet.',
  create: 'Create link',
  copy: 'Copy link',
  copied: 'Link copied',
  regenerate: 'Create new link',
  regenerateConfirm: 'Create a new link? The current link will stop working.',
  revoke: 'Revoke link',
  revokeConfirm: 'Revoke this link? Anyone using it will lose access.',
  revoked: 'Status link revoked',
  close: 'Close',
} as const;

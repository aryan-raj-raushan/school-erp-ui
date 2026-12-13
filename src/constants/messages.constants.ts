export const MESSAGES_PAGE = {
  title: 'Messages',
  staffSubtitle: 'Talk to parents about their child',
  newMessage: 'New Message',
  empty: 'No messages yet',
  emptyStaffHint: 'Write to a parent, or wait for a parent to write from the parent app.',
  emptyParentHint: 'Write to the class teacher or the school office.',
  pick: 'Choose a conversation to read it',
  office: 'School office',
  placeholder: 'Write a message',
  send: 'Send',
  back: 'Back to messages',
  closed: 'This teacher is no longer at the school. Please write to the school office.',
  form: {
    to: 'To',
    search: 'Search by student, parent or phone number',
    noMatch: 'No parent found',
    message: 'Message',
    cancel: 'Cancel',
  },
} as const;

export const MESSAGE_MAX_LENGTH = 2000;
export const THREAD_REFRESH_MS = 10_000;
export const UNREAD_REFRESH_MS = 60_000;

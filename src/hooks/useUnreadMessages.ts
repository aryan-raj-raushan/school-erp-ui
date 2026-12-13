'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { UNREAD_REFRESH_MS } from '@/constants/messages.constants';
import { ParentMessages, StaffMessages, type MessagesApi } from '@/services/messages.service';

export const useStaffUnreadMessages = () => useUnreadMessages(StaffMessages);
export const useParentUnreadMessages = () => useUnreadMessages(ParentMessages);

/** Unread messages for the menu badge. */
function useUnreadMessages(api: MessagesApi): number {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    // The badge is a hint; a failed check simply keeps the last known number.
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      api.unreadCount().then((next) => active && setCount(next)).catch(() => undefined);
    };
    check();
    const timer = setInterval(check, UNREAD_REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [api, pathname]);

  return count;
}

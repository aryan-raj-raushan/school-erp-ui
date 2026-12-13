"use client";

import { useStaffUnreadMessages } from "@/hooks/useUnreadMessages";
import { UnreadBadge } from "./UnreadBadge";

export function StaffUnreadBadge() {
  return <UnreadBadge count={useStaffUnreadMessages()} />;
}

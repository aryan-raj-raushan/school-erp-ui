'use client';

import { useAuthStore } from '@/store/auth.store';

/** True for teachers, who only see their own class sections and have no say over school-wide setup. */
export function useClassRestricted(): boolean {
  return useAuthStore((s) => s.user?.class_restricted ?? false);
}

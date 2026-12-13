'use client';

import { useSyncExternalStore } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { getGreeting, fmtToday } from '@/lib/dashboard.utils';
import { AuthContext } from '@/types';
import { useClassRestricted } from './useClassRestricted';

const subscribe = () => () => {};

export function useDashboardIdentity() {
  const user = useAuthStore((s) => s.user);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const firstName = mounted ? (user?.first_name ?? '') : '';
  const greeting = mounted ? getGreeting() : '';
  return {
    firstName,
    greeting,
    headline: greeting ? `${greeting}, ${firstName || 'there'}` : '',
    today: mounted ? fmtToday() : '',
  };
}

export type DashboardVariant = 'platform' | 'teacher' | 'school';

export function useDashboardVariant(): DashboardVariant {
  const context = useAuthStore((s) => s.context);
  const isClassRestricted = useClassRestricted();
  if (context === AuthContext.COMPANY) return 'platform';
  if (isClassRestricted) return 'teacher';
  return 'school';
}

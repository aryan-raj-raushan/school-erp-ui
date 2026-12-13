'use client';

import { useMemo } from 'react';
import { SETTINGS_ITEMS, type SettingItem } from '@/constants/settings';
import { isPathBlocked } from '@/lib/route-permissions';
import { useAuthStore } from '@/store/auth.store';

/** Settings screens the signed-in user can open. */
export function useSettingsItems(): SettingItem[] {
  const user = useAuthStore((s) => s.user);
  const context = useAuthStore((s) => s.context);
  const permissions = useAuthStore((s) => s.permissions);

  return useMemo(
    () => SETTINGS_ITEMS.filter((item) => !isPathBlocked(`/settings/${item.slug}`, user, context, permissions)),
    [user, context, permissions],
  );
}

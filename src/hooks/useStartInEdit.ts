'use client';

import { useSearchParams } from 'next/navigation';
import { usePermissions } from './usePermissions';
import type { RequiredPermission } from '@/constants/permissions.registry';

/** Whether a detail screen opened with `?edit=true` may start in edit mode. */
export function useStartInEdit(permission: RequiredPermission): boolean {
  const { can } = usePermissions();
  return useSearchParams().get('edit') === 'true' && can(permission);
}

'use client';

import { useAuthStore } from '@/store/auth.store';
import { type AppPermission, type RequiredPermission } from '@/constants/permissions.registry';

export function usePermissions() {
  const permissions = useAuthStore((s) => s.permissions);

  const hasAnyPermission = (...perms: AppPermission[]): boolean =>
    perms.some((p) => permissions.includes(p));

  return {
    /** True if user has this exact permission */
    hasPermission: (perm: AppPermission): boolean => permissions.includes(perm),
    /** True if user has AT LEAST ONE of the given permissions */
    hasAnyPermission,
    /** True if user has ALL of the given permissions */
    hasAllPermissions: (...perms: AppPermission[]): boolean => perms.every((p) => permissions.includes(p)),
    /** Whether a control with this requirement should show; controls without one always do */
    can: (required?: RequiredPermission): boolean =>
      !required || hasAnyPermission(...(typeof required === 'string' ? [required] : required)),
    /** Raw permission list */
    permissions,
  };
}

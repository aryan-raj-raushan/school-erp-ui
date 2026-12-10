'use client';

import { useMemo } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { PLATFORM_PERMISSIONS } from '@/constants/platform-permissions.constants';

export function usePlatformAccess() {
  const permissions = useAuthStore((s) => s.permissions);

  return useMemo(() => {
    const has = (slug: string) => permissions.includes(slug);
    return {
      canViewSchools: has(PLATFORM_PERMISSIONS.schools),
      canManageSchools: has(PLATFORM_PERMISSIONS.schoolsManage),
      canApproveSchools: has(PLATFORM_PERMISSIONS.schoolsApprove),
      canLoginAsSchool: has(PLATFORM_PERMISSIONS.schoolsLoginAs),
      canViewSubscriptions:
        has(PLATFORM_PERMISSIONS.subscriptions) || has(PLATFORM_PERMISSIONS.subscriptionsManage),
      canManageSubscriptions: has(PLATFORM_PERMISSIONS.subscriptionsManage),
      canViewBilling: has(PLATFORM_PERMISSIONS.billing),
      canManageBilling: has(PLATFORM_PERMISSIONS.billingManage),
      canApprovePayments: has(PLATFORM_PERMISSIONS.approvePayments),
    };
  }, [permissions]);
}

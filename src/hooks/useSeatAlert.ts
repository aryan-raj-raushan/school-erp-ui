'use client';

import { useEffect, useState } from 'react';
import { PERMISSIONS } from '@/constants/permissions.registry';
import { usePermissions } from '@/hooks/usePermissions';
import { SubscriptionsService } from '@/services/subscriptions.service';
import type { SeatUsage } from '@/types';

/** Student seats used, for people who can see the school's plan. */
export function useSeatAlert(): SeatUsage | null {
  const { can } = usePermissions();
  const canViewPlan = can(PERMISSIONS.settings.view);
  const [students, setStudents] = useState<SeatUsage | null>(null);

  useEffect(() => {
    if (!canViewPlan) return;
    SubscriptionsService.getMyPlans()
      .then(({ usage }) => setStudents(usage.students))
      .catch(() => setStudents(null));
  }, [canViewPlan]);

  return students;
}

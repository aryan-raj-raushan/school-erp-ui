'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { SchoolsService } from '@/services/schools.service';
import { SubscriptionsService } from '@/services/subscriptions.service';
import { InvoicesService } from '@/services/invoices.service';
import { ROUTES } from '@/constants';
import { PLATFORM_ACTIONS } from '@/constants/dashboard.constants';
import { fmtNumber } from '@/lib/dashboard.utils';
import { useDashboardIdentity } from './useDashboardShared';
import { Role } from '@/types';
import type { DashStat } from '@/types/dashboard.types';

const COPY: Record<string, { label: string; subtitle: string }> = {
  [Role.SALES]: { label: 'Sales executive', subtitle: 'Your assigned schools' },
  [Role.OPERATOR]: { label: 'Operator', subtitle: 'Payment verification' },
};
const DEFAULT_COPY = { label: 'Platform admin', subtitle: 'All schools & subscriptions' };

interface Counts {
  totalSchools: number;
  activeSchools: number;
  activeSubscriptions: number;
  overdueInvoices: number;
}

export function usePlatformDashboardPage() {
  const role = useAuthStore((s) => s.user?.role);
  const identity = useDashboardIdentity();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [schools, active, subs, overdue] = await Promise.all([
        SchoolsService.list({ limit: 1 }),
        SchoolsService.list({ limit: 1, is_active: true }),
        SubscriptionsService.list({ limit: 1, status: 'ACTIVE' }),
        InvoicesService.list({ limit: 1, status: 'OVERDUE' }),
      ]);
      setCounts({
        totalSchools: schools.pagination.total,
        activeSchools: active.pagination.total,
        activeSubscriptions: subs.pagination.total,
        overdueInvoices: overdue.pagination.total,
      });
    } catch {
      setCounts(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch: state updates happen after the requests resolve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const isSuperAdmin = role === Role.SUPER_ADMIN || role === Role.ADMIN;
  const copy = (role && COPY[role]) || DEFAULT_COPY;

  const total = counts?.totalSchools ?? 0;
  const active = counts?.activeSchools ?? 0;
  const overdue = counts?.overdueInvoices ?? 0;

  const stats: DashStat[] = [
    { key: 'schools', label: 'Total schools', value: fmtNumber(total), sub: isSuperAdmin ? 'All registered' : 'Assigned to you', href: ROUTES.schools },
    { key: 'active', label: 'Active schools', value: fmtNumber(active), sub: 'Currently active', href: ROUTES.schools },
    { key: 'subs', label: 'Subscriptions', value: fmtNumber(counts?.activeSubscriptions ?? 0), sub: 'Currently billing', href: ROUTES.subscriptions },
    { key: 'overdue', label: 'Overdue invoices', value: fmtNumber(overdue), sub: 'Need follow-up', href: '/billing', tone: overdue > 0 ? 'danger' : 'default' },
  ];

  return {
    isLoading,
    refresh: load,
    overline: [identity.today, copy.label, copy.subtitle].filter(Boolean).join(' · '),
    title: identity.headline,
    stats,
    actions: PLATFORM_ACTIONS,
    activation: { percent: total > 0 ? Math.round((active / total) * 100) : null, active, inactive: total - active },
    overdue,
    subscriptions: counts?.activeSubscriptions ?? 0,
  };
}

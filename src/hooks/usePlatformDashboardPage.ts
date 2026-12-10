'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { SchoolsService } from '@/services/schools.service';
import { SubscriptionsService } from '@/services/subscriptions.service';
import { InvoicesService } from '@/services/invoices.service';
import { DashboardService, type PlatformDashboard } from '@/services/dashboard.service';
import { ROUTES } from '@/constants';
import { DASH_CHART_COLORS, PLATFORM_ACTIONS } from '@/constants/dashboard.constants';
import { fmtNumber, fmtRupees } from '@/lib/dashboard.utils';
import { useDashboardIdentity } from './useDashboardShared';
import { Role } from '@/types';
import type { DashAccent, DashAgendaItem, DashBarRow, DashMetric, DashSegment, DashStat } from '@/types/dashboard.types';

const COPY: Record<string, { label: string; subtitle: string }> = {
  [Role.SALES]: { label: 'Sales executive', subtitle: 'Your assigned schools' },
  [Role.OPERATOR]: { label: 'Operator', subtitle: 'Payment verification' },
};
const DEFAULT_COPY = { label: 'Platform admin', subtitle: 'All schools & subscriptions' };

const DAY_MS = 86_400_000;

export interface PlatformAlert {
  key: string;
  label: string;
  detail: string;
  count: number;
  href: string;
  tone: 'rose' | 'amber' | 'sky' | 'violet';
}

/**
 * Fallback used when the summary endpoint is unavailable (e.g. an older API
 * build): the same four counts the dashboard showed before, with everything
 * else left empty so the panels render their empty states.
 */
async function loadCountsOnly(): Promise<PlatformDashboard> {
  const [schools, active, subs, overdue] = await Promise.all([
    SchoolsService.list({ limit: 1 }),
    SchoolsService.list({ limit: 1, is_active: true }),
    SubscriptionsService.list({ limit: 1, status: 'ACTIVE' }),
    InvoicesService.list({ limit: 1, status: 'OVERDUE' }),
  ]);
  const total = schools.pagination.total;
  const activeCount = active.pagination.total;
  return {
    generated_at: new Date().toISOString(),
    schools: { total, active: activeCount, inactive: Math.max(0, total - activeCount), pending_approval: 0, new_this_month: 0 },
    subscriptions: { by_status: {}, active: subs.pagination.total, trial: 0, plan_mix: [], expiring_soon: [], expiring_count: 0 },
    invoices: { by_status: {}, overdue: overdue.pagination.total, outstanding_amount: 0, overdue_amount: 0 },
    payments: { pending_verification: 0, collected_this_month: 0, collected_last_month: 0, monthly: [] },
    recent_schools: [],
  };
}

function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
}

function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / DAY_MS);
}

function relativeDays(days: number | null): string {
  if (days == null) return 'No end date';
  if (days <= 0) return 'Ends today';
  if (days === 1) return 'Ends tomorrow';
  return `Ends in ${days} days`;
}

function renewalAccent(days: number | null): DashAccent {
  if (days == null) return 'sky';
  if (days <= 7) return 'rose';
  if (days <= 15) return 'amber';
  return 'sky';
}

function trendDelta(current: number, previous: number): string | null {
  if (previous <= 0) return null;
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}% vs last month`;
}

export function usePlatformDashboardPage() {
  const role = useAuthStore((s) => s.user?.role);
  const identity = useDashboardIdentity();
  const [data, setData] = useState<PlatformDashboard | null>(null);
  const [detailed, setDetailed] = useState(true);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setError(false);
    try {
      setData(await DashboardService.getPlatformDashboard());
      setDetailed(true);
    } catch {
      try {
        setData(await loadCountsOnly());
        setDetailed(false);
      } catch {
        setError(true);
      }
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

  const schools = data?.schools ?? { total: 0, active: 0, inactive: 0, pending_approval: 0, new_this_month: 0 };
  const subs = data?.subscriptions;
  const invoices = data?.invoices;
  const payments = data?.payments;

  const overdue = invoices?.overdue ?? 0;
  const collected = payments?.collected_this_month ?? 0;
  const outstanding = invoices?.outstanding_amount ?? 0;
  const trial = subs?.trial ?? 0;

  const moneyStats: DashStat[] = detailed
    ? [
        { key: 'collected', label: 'Collected', value: fmtRupees(collected), sub: 'This month', href: '/billing', tone: 'info' },
        { key: 'outstanding', label: 'Outstanding', value: fmtRupees(outstanding), sub: 'Unpaid invoices', href: '/invoices', tone: outstanding > 0 ? 'warn' : 'default' },
      ]
    : [];

  const stats: DashStat[] = [
    { key: 'schools', label: 'Total schools', value: fmtNumber(schools.total), sub: isSuperAdmin ? 'All registered' : 'Assigned to you', href: ROUTES.schools },
    { key: 'active', label: 'Active schools', value: fmtNumber(schools.active), sub: detailed && schools.new_this_month > 0 ? `+${schools.new_this_month} this month` : 'Currently active', href: ROUTES.schools },
    { key: 'subs', label: 'Subscriptions', value: fmtNumber(subs?.active ?? 0), sub: detailed && trial > 0 ? `+${trial} on trial` : 'Currently billing', href: ROUTES.subscriptions },
    ...moneyStats,
    { key: 'overdue', label: 'Overdue invoices', value: fmtNumber(overdue), sub: 'Need follow-up', href: '/invoices', tone: overdue > 0 ? 'danger' : 'default' },
  ];

  const expiring = subs?.expiring_soon ?? [];
  const alerts: PlatformAlert[] = detailed
    ? [
        { key: 'overdue', label: 'Overdue invoices', detail: invoices?.overdue_amount ? `${fmtRupees(invoices.overdue_amount)} unpaid` : 'Past due date', count: overdue, href: '/invoices', tone: 'rose' },
        { key: 'verify', label: 'Payments to verify', detail: 'Manual payments awaiting review', count: payments?.pending_verification ?? 0, href: '/billing', tone: 'amber' },
        { key: 'renewals', label: 'Renewals due', detail: 'Ending in the next 30 days', count: subs?.expiring_count ?? expiring.length, href: ROUTES.subscriptions, tone: 'sky' },
        { key: 'approvals', label: 'Pending approval', detail: 'Schools waiting to be approved', count: schools.pending_approval, href: ROUTES.schools, tone: 'violet' },
      ]
    : [
        { key: 'overdue', label: 'Overdue invoices', detail: `Across ${fmtNumber(subs?.active ?? 0)} active subscriptions`, count: overdue, href: '/invoices', tone: 'rose' },
      ];

  const revenue: DashBarRow[] = (payments?.monthly ?? []).map((m) => ({ label: monthLabel(m.month), value: Math.round(m.amount) }));
  const revenueMetrics: DashMetric[] = [
    { label: 'This month', value: fmtRupees(collected) },
    { label: 'Last month', value: fmtRupees(payments?.collected_last_month ?? 0) },
    { label: 'Outstanding', value: fmtRupees(outstanding) },
  ];

  const renewals: DashAgendaItem[] = expiring.map((s) => {
    const days = daysUntil(s.end_date);
    return {
      id: s.id,
      title: s.school_name,
      date: s.end_date,
      tag: [s.plan_name, s.status === 'TRIAL' ? 'Trial' : null, relativeDays(days), s.auto_renew ? 'Auto-renews' : null].filter(Boolean).join(' · '),
      accent: renewalAccent(days),
    };
  });

  const recentSchools: DashAgendaItem[] = (data?.recent_schools ?? []).map((s) => {
    const status = s.approval_status === 'PENDING' ? 'Pending approval' : s.is_active ? 'Active' : 'Inactive';
    return {
      id: s.id,
      title: s.name,
      date: s.created_at,
      tag: [s.city, status].filter(Boolean).join(' · '),
      accent: s.approval_status === 'PENDING' ? 'amber' : s.is_active ? 'emerald' : 'indigo',
    };
  });

  const planMix: DashSegment[] = (subs?.plan_mix ?? []).map((p, i) => ({
    label: p.plan_name,
    value: p.count,
    color: DASH_CHART_COLORS[i % DASH_CHART_COLORS.length],
  }));

  const activationMetrics: DashMetric[] = [
    { label: 'New this month', value: fmtNumber(schools.new_this_month), tone: 'indigo' },
    { label: 'Pending approval', value: fmtNumber(schools.pending_approval), tone: 'amber' },
  ];

  return {
    isLoading,
    error,
    detailed,
    refresh: load,
    overline: [identity.today, copy.label, copy.subtitle].filter(Boolean).join(' · '),
    title: identity.headline,
    stats,
    actions: PLATFORM_ACTIONS,
    activation: {
      percent: schools.total > 0 ? Math.round((schools.active / schools.total) * 100) : null,
      active: schools.active,
      inactive: schools.inactive,
      metrics: activationMetrics,
    },
    alerts,
    revenue,
    revenueHasData: revenue.some((r) => r.value > 0),
    revenueDelta: trendDelta(collected, payments?.collected_last_month ?? 0),
    revenueMetrics,
    renewals,
    recentSchools,
    planMix,
  };
}

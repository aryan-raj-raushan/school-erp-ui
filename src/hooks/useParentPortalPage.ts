'use client';

import { useParentChildren } from './useParentChildren';
import { useParentDashboard } from './useParentDashboard';
import { useDashboardIdentity } from './useDashboardShared';
import { ROUTES } from '@/constants';
import { PARENT_ACTIONS } from '@/constants/dashboard.constants';
import { byDate, eventAgenda, examAgenda, fmtNumber, fmtRupees, homeworkAgenda } from '@/lib/dashboard.utils';
import type { DashSegment, DashStat } from '@/types/dashboard.types';

export function useParentPortalPage() {
  const { activeChild } = useParentChildren();
  const { data, isLoading, error } = useParentDashboard();
  const identity = useDashboardIdentity();

  const base = ROUTES.parentPortal;
  const percent = data?.attendance?.attendancePercent ?? null;
  const present = data?.attendance?.totalPresent ?? 0;
  const absent = data?.attendance?.totalAbsent ?? 0;
  const days = data?.attendance?.totalDays ?? 0;
  const pendingAmount = data?.pendingFees?.amount ?? 0;
  const pendingCount = data?.pendingFees?.count ?? 0;
  const exams = examAgenda(data?.upcomingExams ?? []);
  const events = eventAgenda(data?.upcomingEvents ?? []);
  const homework = homeworkAgenda(data?.recentHomework ?? []);

  const stats: DashStat[] = [
    { key: 'attendance', label: 'Attendance', value: percent != null ? `${percent}%` : '—', sub: 'This year', href: `${base}/attendance` },
    { key: 'present', label: 'Days present', value: fmtNumber(present), sub: `of ${fmtNumber(days)} days`, href: `${base}/attendance` },
    {
      key: 'absent',
      label: 'Days absent',
      value: fmtNumber(absent),
      sub: 'This year',
      href: `${base}/attendance`,
      tone: absent > 0 ? 'warn' : 'default',
    },
    {
      key: 'fees',
      label: 'Fees due',
      value: fmtRupees(pendingAmount),
      sub: pendingCount ? `${pendingCount} bill(s) pending` : 'All clear',
      href: `${base}/fees`,
      tone: pendingCount > 0 ? 'danger' : 'default',
    },
    { key: 'exams', label: 'Exams', value: fmtNumber(exams.length), sub: 'Upcoming', href: `${base}/exams` },
    { key: 'homework', label: 'Homework', value: fmtNumber(homework.length), sub: 'Recently assigned', href: `${base}/homework` },
  ];

  const attendanceSplit: DashSegment[] = [
    { label: 'present', value: present, color: '#10b981' },
    { label: 'absent', value: absent, color: '#f43f5e' },
  ];

  const overline = [identity.greeting && `${identity.greeting}${identity.firstName ? `, ${identity.firstName}` : ''}`, activeChild?.class_label]
    .filter(Boolean)
    .join(' · ');

  return {
    isLoading,
    error,
    overline,
    title: activeChild?.student_name ?? 'Your child',
    stats,
    actions: PARENT_ACTIONS,
    attendance: { percent, days, split: attendanceSplit, href: `${base}/attendance` },
    fees: { amount: fmtRupees(pendingAmount), count: pendingCount, href: `${base}/fees` },
    homework,
    homeworkHref: `${base}/homework`,
    upcoming: byDate([...exams, ...events]),
  };
}

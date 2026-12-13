'use client';

import { useDashboard } from './useDashboard';
import { useDashboardIdentity } from './useDashboardShared';
import { usePermissions } from './usePermissions';
import { useAuthStore } from '@/store/auth.store';
import { PERMISSIONS, type AppPermission } from '@/constants/permissions.registry';
import { Role } from '@/types';
import { ROUTES } from '@/constants';
import { DASH_CHART_COLORS, SCHOOL_ADMIN_ACTIONS } from '@/constants/dashboard.constants';
import {
  attendanceSegments,
  eventAgenda,
  examAgenda,
  fmtNumber,
  fmtRupees,
  fmtTrendLabel,
  homeworkAgenda,
} from '@/lib/dashboard.utils';
import type { DashMetric, DashSegment, DashStat } from '@/types/dashboard.types';

/** Which permission unlocks each stat tile; tiles without an entry are shown to everyone. */
const STAT_PERMISSION: Record<string, AppPermission> = {
  students: PERMISSIONS.students.view,
  staff: PERMISSIONS.staff.view,
  parents: PERMISSIONS.parents.view,
  classes: PERMISSIONS.classes.view,
  leave: PERMISSIONS.leave.approve,
  'fee-bills': PERMISSIONS.fees.view,
  salaries: PERMISSIONS.salary.view,
};

function toSegments(rows: { name: string; value: number }[]): DashSegment[] {
  return rows.map((r, i) => ({ label: r.name, value: r.value, color: DASH_CHART_COLORS[i % DASH_CHART_COLORS.length] }));
}

export function useAdminDashboardPage() {
  const { data, isLoading, error, refresh } = useDashboard();
  const identity = useDashboardIdentity();
  const { hasPermission } = usePermissions();
  const isSchoolAdmin = useAuthStore((st) => st.user?.role) === Role.SCHOOL_ADMIN;
  const allowed = (permission?: AppPermission) => !permission || hasPermission(permission);

  const teacherLeave = data?.leave?.pending.teacher ?? 0;
  const studentLeave = data?.leave?.pending.student ?? 0;
  const pendingLeave = teacherLeave + studentLeave;
  const feeBills = data?.fees?.pendingCount ?? 0;
  const salariesDue = data?.finance?.pendingSalaryCount ?? 0;

  const allStats: DashStat[] = [
    { key: 'students', label: 'Students', value: fmtNumber(data?.counts.students ?? 0), sub: 'Active enrolled', href: ROUTES.students },
    { key: 'staff', label: 'Staff', value: fmtNumber(data?.counts.staff ?? 0), sub: 'Teaching & support', href: ROUTES.staffs },
    { key: 'parents', label: 'Parents', value: fmtNumber(data?.counts.parents ?? 0), sub: 'Registered', href: '/parents' },
    {
      key: 'classes',
      label: 'Classes',
      value: fmtNumber(data?.counts.classes ?? 0),
      sub: `${fmtNumber(data?.counts.subjects ?? 0)} subjects`,
      href: ROUTES.classes,
    },
    {
      key: 'leave',
      label: 'Leave requests',
      value: fmtNumber(pendingLeave),
      sub: `${teacherLeave} staff · ${studentLeave} student`,
      href: '/leave/applications',
      tone: pendingLeave > 0 ? 'warn' : 'default',
    },
    {
      key: 'fee-bills',
      label: 'Fee bills due',
      value: fmtNumber(feeBills),
      sub: fmtRupees(data?.fees?.totalPending ?? 0),
      href: '/fees/payments',
      tone: feeBills > 0 ? 'danger' : 'default',
    },
    {
      key: 'salaries',
      label: 'Salaries due',
      value: fmtNumber(salariesDue),
      sub: 'Staff awaiting pay',
      href: '/hr/salary',
      tone: salariesDue > 0 ? 'info' : 'default',
    },
  ];

  const billed = data?.fees?.totalBilled ?? 0;
  const collected = data?.fees?.totalCollected ?? 0;
  const income = data?.finance?.totalIncome ?? 0;
  const expenses = data?.finance?.totalExpenses ?? 0;

  const feeMetrics: DashMetric[] = [
    { label: 'Billed', value: fmtRupees(billed), tone: 'indigo' },
    { label: 'Collected', value: fmtRupees(collected), tone: 'emerald' },
    { label: 'Pending', value: fmtRupees(data?.fees?.totalPending ?? 0), tone: 'amber' },
  ];

  const financeMetrics: DashMetric[] = [
    { label: 'Income', value: fmtRupees(income), tone: 'emerald' },
    { label: 'Expenses', value: fmtRupees(expenses), tone: 'rose' },
    { label: 'Net', value: `${income < expenses ? '−' : ''}${fmtRupees(Math.abs(income - expenses))}` },
  ];

  const yearName = data?.currentAcademicYear?.name;

  return {
    isLoading,
    refresh,
    error,
    overline: [identity.today, yearName ? `Session ${yearName}` : null].filter(Boolean).join(' · '),
    title: identity.headline,
    stats: allStats.filter((stat) => allowed(STAT_PERMISSION[stat.key])),
    actions: SCHOOL_ADMIN_ACTIONS.filter((action) => allowed(action.permission)),
    show: {
      setupChecklist: isSchoolAdmin,
      attendance: hasPermission(PERMISSIONS.attendance.view),
      fees: !!data?.fees,
      finance: !!data?.finance,
      students: hasPermission(PERMISSIONS.students.view),
      admissions: hasPermission(PERMISSIONS.admissions.view),
    },
    attendance: {
      rate: data?.attendance?.rate ?? null,
      present: data?.attendance?.present ?? 0,
      absent: data?.attendance?.absent ?? 0,
      segments: attendanceSegments(data?.attendance?.today ?? []),
      trend: (data?.attendance?.trend ?? []).map((r) => ({
        label: fmtTrendLabel(r.date),
        present: r.present,
        absent: r.absent,
      })),
    },
    fees: {
      percent: billed > 0 ? Math.round((collected / billed) * 100) : 0,
      metrics: feeMetrics,
      finance: financeMetrics,
    },
    classRows: (data?.students?.byClass ?? []).map((r) => ({ label: r.class_name, value: Number(r.count) })),
    gender: toSegments((data?.students?.byGender ?? []).map((r) => ({ name: (r.gender ?? 'Unknown').toLowerCase(), value: Number(r.count) }))),
    admissions: toSegments((data?.admissions?.byStatus ?? []).map((r) => ({ name: r.status.replace(/_/g, ' ').toLowerCase(), value: Number(r.count) }))),
    agenda: {
      exams: examAgenda(data?.exams?.upcoming ?? []),
      events: eventAgenda(data?.events.upcoming ?? []),
      homework: homeworkAgenda(data?.homework?.recent ?? []),
    },
  };
}

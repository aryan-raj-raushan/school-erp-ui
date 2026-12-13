'use client';

import { useTeacherDashboard } from './useTeacherDashboard';
import { useDashboardIdentity } from './useDashboardShared';
import { usePermissions } from './usePermissions';
import { PERMISSIONS, type AppPermission } from '@/constants/permissions.registry';
import { TEACHER_ACTIONS } from '@/constants/dashboard.constants';
import { ROUTES } from '@/constants';
import {
  attendanceSegments,
  byDate,
  eventAgenda,
  examAgenda,
  fmtNumber,
  homeworkAgenda,
  summariseAttendance,
} from '@/lib/dashboard.utils';
import type { DashStat } from '@/types/dashboard.types';

/** Which permission unlocks each stat tile. */
const STAT_PERMISSION: Record<string, AppPermission> = {
  rate: PERMISSIONS.attendance.view,
  present: PERMISSIONS.attendance.view,
  absent: PERMISSIONS.attendance.view,
  homework: PERMISSIONS.homework.view,
  exams: PERMISSIONS.exams.view,
};

export function useTeacherDashboardPage() {
  const { data, isLoading, error, refresh } = useTeacherDashboard();
  const identity = useDashboardIdentity();
  const { can } = usePermissions();

  const summary = data?.attendanceSummary ?? [];
  const att = summariseAttendance(summary);
  const exams = examAgenda(data?.upcomingExams ?? []);
  const events = eventAgenda(data?.upcomingEvents ?? []);
  const homework = homeworkAgenda(data?.recentHomework ?? []);

  const stats: DashStat[] = [
    { key: 'rate', label: 'Attendance', value: att.rate != null ? `${att.rate}%` : '—', sub: 'My classes today', href: '/attendance/students' },
    { key: 'present', label: 'Present', value: fmtNumber(att.present), sub: `of ${fmtNumber(att.total)} marked`, href: '/attendance/students' },
    {
      key: 'absent',
      label: 'Absent',
      value: fmtNumber(att.absent),
      sub: 'Today',
      href: '/attendance/students',
      tone: att.absent > 0 ? 'danger' : 'default',
    },
    { key: 'homework', label: 'My homework', value: fmtNumber(homework.length), sub: 'Recently assigned', href: ROUTES.homework },
    { key: 'exams', label: 'Exams', value: fmtNumber(exams.length), sub: 'Upcoming', href: '/exam/exams', tone: exams.length > 0 ? 'warn' : 'default' },
  ];

  return {
    isLoading,
    refresh,
    error,
    overline: identity.today ? `${identity.today} · Teacher workspace` : '',
    title: identity.headline,
    stats: stats.filter((stat) => can(STAT_PERMISSION[stat.key])),
    actions: TEACHER_ACTIONS.filter((action) => can(action.permission)),
    showAttendance: can(PERMISSIONS.attendance.view),
    showHomework: can(PERMISSIONS.homework.view),
    attendance: { rate: att.rate, total: att.total, segments: attendanceSegments(summary) },
    homework,
    upcoming: byDate([...exams, ...events]),
  };
}

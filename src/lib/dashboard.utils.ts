import { ATTENDANCE_STATUS_COLORS } from '@/constants/dashboard.constants';
import type { RecentHomework, UpcomingEvent, UpcomingExam } from '@/services/dashboard.service';
import type { DashAgendaItem, DashSegment } from '@/types/dashboard.types';

export function getGreeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function fmtNumber(n: number): string {
  return n.toLocaleString('en-IN');
}

export function fmtRupees(n: number): string {
  if (n >= 10_00_000) return `₹${(n / 10_00_000).toFixed(1)}L`;
  if (n >= 1_000) return `₹${(n / 1_000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

export function fmtShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function fmtToday(): string {
  return new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function fmtTrendLabel(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
}

export function summariseAttendance(rows: { status: string; count: number }[]) {
  const present = rows.filter((r) => r.status === 'PRESENT').reduce((s, r) => s + Number(r.count), 0);
  const absent = rows.filter((r) => r.status === 'ABSENT').reduce((s, r) => s + Number(r.count), 0);
  const total = rows.reduce((s, r) => s + Number(r.count), 0);
  return { present, absent, total, rate: total ? Math.round((present / total) * 100) : null };
}

export function attendanceSegments(rows: { status: string; count: number }[]): DashSegment[] {
  return rows
    .map((r) => ({
      label: r.status.replace(/_/g, ' ').toLowerCase(),
      value: Number(r.count),
      color: ATTENDANCE_STATUS_COLORS[r.status] ?? '#94a3b8',
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function examAgenda(exams: UpcomingExam[]): DashAgendaItem[] {
  return exams.map((e) => ({ id: e.id, title: e.name, date: e.start_date, tag: 'Exam', accent: 'amber' }));
}

export function eventAgenda(events: UpcomingEvent[]): DashAgendaItem[] {
  return events.map((e) => ({
    id: e.id,
    title: e.name,
    date: e.from_date,
    tag: e.type === 'HOLIDAY' ? 'Holiday' : 'Event',
    accent: e.type === 'HOLIDAY' ? 'pink' : 'sky',
  }));
}

export function homeworkAgenda(homework: RecentHomework[]): DashAgendaItem[] {
  return homework.map((h) => ({
    id: h.id,
    title: h.title,
    date: h.due_date,
    tag: h.due_date ? 'Homework due' : (h.status ?? 'Homework'),
    accent: 'blue',
  }));
}

export function byDate(items: DashAgendaItem[]): DashAgendaItem[] {
  return [...items].sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
}

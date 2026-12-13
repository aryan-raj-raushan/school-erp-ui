import { PERMISSIONS } from '@/constants/permissions.registry';
import {
  UserPlus,
  UserCog,
  ClipboardCheck,
  Receipt,
  CalendarOff,
  Megaphone,
  MessagesSquare,
  BookOpen,
  GraduationCap,
  Wallet,
  Users,
  Building2,
  CreditCard,
  FileText,
  Clock,
  DoorOpen,
  UserCircle,
} from 'lucide-react';
import type { DashAccent, DashAction } from '@/types/dashboard.types';
import { ROUTES } from './app.constants';

export const DASH_ACCENT_CLASSES: Record<DashAccent, string> = {
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  pink: 'bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300',
  indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  rose: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
  teal: 'bg-teal-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
};

export const DASH_CHART_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
];

export const SCHOOL_ADMIN_ACTIONS: DashAction[] = [
  { label: 'Add student', icon: UserPlus, href: '/students/create-new', accent: 'violet', permission: PERMISSIONS.students.create },
  { label: 'Attendance', icon: ClipboardCheck, href: '/attendance/students', accent: 'emerald', permission: PERMISSIONS.attendance.view },
  { label: 'Collect fee', icon: Receipt, href: '/fees/payments', accent: 'amber', permission: PERMISSIONS.fees.approve },
  { label: 'Leave', icon: CalendarOff, href: '/leave/applications', accent: 'rose', permission: PERMISSIONS.leave.approve },
  { label: 'Add staff', icon: UserCog, href: ROUTES.staffNew, accent: 'blue', permission: PERMISSIONS.staff.create },
  { label: 'Holidays', icon: Megaphone, href: '/school/holidays-events', accent: 'pink', permission: PERMISSIONS.events.create },
];

export const TEACHER_ACTIONS: DashAction[] = [
  { label: 'Attendance', icon: ClipboardCheck, href: '/attendance/students', accent: 'emerald', permission: PERMISSIONS.attendance.view },
  { label: 'Homework', icon: BookOpen, href: ROUTES.homework, accent: 'blue', permission: PERMISSIONS.homework.view },
  { label: 'New homework', icon: FileText, href: ROUTES.homeworkNew, accent: 'violet', permission: PERMISSIONS.homework.create },
  { label: 'Students', icon: Users, href: ROUTES.students, accent: 'indigo', permission: PERMISSIONS.students.view },
  { label: 'Exams', icon: GraduationCap, href: '/exam/exams', accent: 'amber', permission: PERMISSIONS.exams.view },
  { label: 'Leave', icon: CalendarOff, href: '/leave/apply', accent: 'rose', permission: PERMISSIONS.leave.view },
];

export const PLATFORM_ACTIONS: DashAction[] = [
  { label: 'Schools', icon: Building2, href: ROUTES.schools, accent: 'violet' },
  { label: 'Subscriptions', icon: Wallet, href: ROUTES.subscriptions, accent: 'blue' },
  { label: 'Billing', icon: CreditCard, href: '/billing', accent: 'amber' },
  { label: 'Invoices', icon: Receipt, href: '/invoices', accent: 'rose' },
];

export const PARENT_ACTIONS: DashAction[] = [
  { label: 'Timetable', icon: Clock, href: `${ROUTES.parentPortal}/timetable`, accent: 'indigo' },
  { label: 'Results', icon: GraduationCap, href: `${ROUTES.parentPortal}/results`, accent: 'violet' },
  { label: 'Notices', icon: Megaphone, href: `${ROUTES.parentPortal}/notices`, accent: 'pink' },
  { label: 'Messages', icon: MessagesSquare, href: `${ROUTES.parentPortal}/messages`, accent: 'emerald' },
  { label: 'Apply leave', icon: CalendarOff, href: `${ROUTES.parentPortal}/leave`, accent: 'rose' },
  { label: 'Gate passes', icon: DoorOpen, href: `${ROUTES.parentPortal}/gate-passes`, accent: 'teal' },
  { label: 'Profile', icon: UserCircle, href: `${ROUTES.parentPortal}/profile`, accent: 'blue' },
];

export const ATTENDANCE_STATUS_COLORS: Record<string, string> = {
  PRESENT: '#10b981',
  ABSENT: '#f43f5e',
  LATE: '#f59e0b',
  HALF_DAY: '#8b5cf6',
  LEAVE: '#3b82f6',
  EXCUSED: '#06b6d4',
  EARLY_EXIT: '#ec4899',
  MISSING_PUNCH: '#94a3b8',
  HOLIDAY: '#6366f1',
};

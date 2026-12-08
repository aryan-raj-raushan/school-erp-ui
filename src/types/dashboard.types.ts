import type { AppPermission } from '@/constants/permissions.registry';
import type { LucideIcon } from 'lucide-react';

export type DashAccent =
  | 'violet'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'pink'
  | 'indigo'
  | 'rose'
  | 'teal'
  | 'sky';

export type DashStatTone = 'default' | 'warn' | 'danger' | 'info';

export interface DashStat {
  key: string;
  label: string;
  value: string;
  sub?: string;
  href: string;
  tone?: DashStatTone;
}

export interface DashAction {
  label: string;
  icon: LucideIcon;
  href: string;
  accent: DashAccent;
  /** Hide the action from users without this permission. */
  permission?: AppPermission;
}

export interface DashAgendaItem {
  id: string;
  title: string;
  date: string | null;
  tag: string;
  accent: DashAccent;
}

export interface DashSegment {
  label: string;
  value: number;
  color: string;
}

export interface DashBarRow {
  label: string;
  value: number;
}

export interface DashTrendPoint {
  label: string;
  present: number;
  absent: number;
}

export interface DashMetric {
  label: string;
  value: string;
  tone?: 'emerald' | 'amber' | 'rose' | 'indigo';
}

import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';

export interface AttendanceSummaryRow {
  status: string;
  count: number;
}

export interface AttendanceTrendRow {
  date: string;
  present: number;
  absent: number;
}

export interface ClasswiseStudentRow {
  class_id: string;
  class_name: string;
  count: number;
}

export interface GenderRow {
  gender: string | null;
  count: number;
}

export interface AdmissionStatusRow {
  status: string;
  count: number;
}

export interface HomeworkStatusRow {
  status: string | null;
  count: number;
}

export interface FeeStatusRow {
  status: string;
  total: string;
  paid: string;
  count: number;
}

export interface UpcomingEvent {
  id: string;
  name: string;
  type: string;
  from_date: string;
  to_date: string;
}

export interface UpcomingExam {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
}

export interface RecentHomework {
  id: string;
  title: string;
  status: string | null;
  due_date: string | null;
}

/** Sections the signed-in user has no permission for come back as null. */
export interface AdminDashboard {
  date: string;
  currentAcademicYear: { id: string; name: string; is_active: boolean } | null;
  counts: {
    students: number | null;
    staff: number | null;
    parents: number | null;
    classes: number;
    subjects: number;
  };
  attendance: {
    today: AttendanceSummaryRow[];
    rate: number | null;
    present: number;
    absent: number;
    trend: AttendanceTrendRow[];
  } | null;
  fees: {
    totalBilled: number;
    totalCollected: number;
    totalPending: number;
    pendingCount: number;
    byStatus: FeeStatusRow[];
  } | null;
  admissions: { byStatus: AdmissionStatusRow[] } | null;
  students: { byGender: GenderRow[]; byClass: ClasswiseStudentRow[] } | null;
  leave: { pending: { teacher: number; student: number } } | null;
  events: { upcoming: UpcomingEvent[] };
  homework: { byStatus: HomeworkStatusRow[]; recent: RecentHomework[] } | null;
  exams: { upcoming: UpcomingExam[] } | null;
  finance: { totalIncome: number; totalExpenses: number; pendingSalaryCount: number | null } | null;
}

export interface TeacherDashboard {
  attendanceSummary: AttendanceSummaryRow[];
  recentHomework: RecentHomework[];
  upcomingExams: UpcomingExam[];
  upcomingEvents: UpcomingEvent[];
}

export interface ParentAttendanceSummary {
  totalPresent: number;
  totalAbsent: number;
  totalDays: number;
  attendancePercent: number;
}

export interface ParentDashboard {
  attendance: ParentAttendanceSummary | null;
  recentHomework: RecentHomework[];
  upcomingExams: UpcomingExam[];
  upcomingEvents: UpcomingEvent[];
  pendingFees: { count: number; amount: number };
}

export type SetupStepKey =
  | 'school_profile'
  | 'academic_year'
  | 'classes'
  | 'sections'
  | 'timings'
  | 'staff'
  | 'students'
  | 'parent_logins';

export interface SetupStep {
  key: SetupStepKey;
  done: boolean;
  count: number | null;
}

export interface SetupStatus {
  steps: SetupStep[];
  completed: number;
  total: number;
}

export interface PlatformRecentSchool {
  id: string;
  name: string;
  city: string | null;
  logo_url: string | null;
  is_active: boolean;
  approval_status: string | null;
  created_at: string;
}

export interface PlatformExpiringSubscription {
  id: string;
  school_id: string;
  school_name: string;
  plan_name: string;
  status: string;
  end_date: string | null;
  auto_renew: boolean;
}

export interface PlatformDashboard {
  generated_at: string;
  schools: {
    total: number;
    active: number;
    inactive: number;
    pending_approval: number;
    new_this_month: number;
  };
  subscriptions: {
    by_status: Record<string, number>;
    active: number;
    trial: number;
    plan_mix: { plan_name: string; count: number }[];
    expiring_soon: PlatformExpiringSubscription[];
    expiring_count: number;
  };
  invoices: {
    by_status: Record<string, number>;
    overdue: number;
    outstanding_amount: number;
    overdue_amount: number;
  };
  payments: {
    pending_verification: number;
    collected_this_month: number;
    collected_last_month: number;
    /** Last six calendar months, oldest first; `month` is `YYYY-MM`. */
    monthly: { month: string; amount: number }[];
  };
  recent_schools: PlatformRecentSchool[];
}

export const DashboardService = {
  async getSetupStatus(): Promise<SetupStatus> {
    const res = await apiGateway.get<SetupStatus>(ENDPOINTS.dashboard.setupStatus);
    return res.data;
  },

  async getAdminDashboard(): Promise<AdminDashboard> {
    const res = await apiGateway.get<AdminDashboard>(ENDPOINTS.dashboard.admin);
    return res.data;
  },

  async getTeacherDashboard(): Promise<TeacherDashboard> {
    const res = await apiGateway.get<TeacherDashboard>(ENDPOINTS.dashboard.teacher);
    return res.data;
  },

  async getParentDashboard(): Promise<ParentDashboard> {
    const res = await apiGateway.get<ParentDashboard>(ENDPOINTS.dashboard.parent);
    return res.data;
  },

  async getPlatformDashboard(): Promise<PlatformDashboard> {
    const res = await apiGateway.get<PlatformDashboard>(ENDPOINTS.dashboard.platform);
    return res.data;
  },
};

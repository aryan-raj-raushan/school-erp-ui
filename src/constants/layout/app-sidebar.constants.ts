import {
  Users,
  FileText,
  Settings,
  CircleHelp,
  ClipboardCheck,
  Wallet,
  CalendarDays,
  Building2,
  CircleDollarSign,
  GraduationCap,
  BookOpen,
  Palette,
  LayoutDashboard,
  Landmark,
  Receipt,
  Wifi,
  UsersRound,
  Contact,
} from "lucide-react";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { PLATFORM_PERMISSIONS, type PlatformPermissionSlug } from "@/constants/platform-permissions.constants";
import { NavItemConfig } from "@/types/layout/app-sidebar";

export const APP_NAV_USER = {
  name: "shadcn",
  email: "m@example.com",
  avatar: "/avatars/shadcn.jpg",
};

/* ---------------------------------------------------
Super Admin — dedicated sidebar, no School Admin modules
--------------------------------------------------- */
export const SUPER_ADMIN_NAV_MAIN: NavItemConfig[] = [
  {
    title: "Super Admin Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Schools",
    url: "/schools",
    icon: Building2,
  },
  {
    title: "Subscriptions",
    url: "/subscriptions",
    icon: CircleDollarSign,
  },
  {
    title: "Plans",
    url: "/plans",
    icon: Receipt,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: Landmark,
  },
  {
    title: "RFID Inventory",
    url: "/rfid-inventory",
    icon: Wifi,
  },
  {
    title: "Team",
    url: "/team",
    icon: UsersRound,
  },
];

const CUSTOM_ROLE_NAV_PERMISSIONS: Record<string, PlatformPermissionSlug[]> = {
  "/dashboard": [PLATFORM_PERMISSIONS.dashboard],
  "/schools": [PLATFORM_PERMISSIONS.schools],
  "/subscriptions": [PLATFORM_PERMISSIONS.subscriptions, PLATFORM_PERMISSIONS.subscriptionsManage],
  "/plans": [PLATFORM_PERMISSIONS.plans],
  "/billing": [PLATFORM_PERMISSIONS.billing, PLATFORM_PERMISSIONS.approvePayments],
  "/rfid-inventory": [PLATFORM_PERMISSIONS.rfidInventory],
};

/* ---------------------------------------------------
Custom platform role — Super Admin modules gated by the role's permissions
--------------------------------------------------- */
export const CUSTOM_ROLE_NAV_MAIN: NavItemConfig[] = SUPER_ADMIN_NAV_MAIN.filter(
  (item) => item.url in CUSTOM_ROLE_NAV_PERMISSIONS,
).map((item) => ({ ...item, permissions: CUSTOM_ROLE_NAV_PERMISSIONS[item.url] }));

export const SUPER_ADMIN_NAV_SECONDARY: NavItemConfig[] = [
  {
    title: "Appearance",
    url: "/appearance",
    icon: Palette,
  },
  {
    title: "Get Help",
    url: "/help",
    icon: CircleHelp,
  },
];

/* ---------------------------------------------------
Sales Executive — scoped to their assigned schools
--------------------------------------------------- */
export const SALES_NAV_MAIN: NavItemConfig[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Schools",
    url: "/schools",
    icon: Building2,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: Landmark,
  },
];

export const SALES_NAV_SECONDARY: NavItemConfig[] = [
  {
    title: "Appearance",
    url: "/appearance",
    icon: Palette,
  },
  {
    title: "Get Help",
    url: "/help",
    icon: CircleHelp,
  },
];

/* ---------------------------------------------------
Operator — company-wide payment verification staff
--------------------------------------------------- */
export const OPERATOR_NAV_MAIN: NavItemConfig[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Schools",
    url: "/schools",
    icon: Building2,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: Landmark,
  },
];

export const OPERATOR_NAV_SECONDARY: NavItemConfig[] = SALES_NAV_SECONDARY;

/* ---------------------------------------------------
School Admin & staff — daily work first, one-time configuration grouped under School Setup
--------------------------------------------------- */
export const SCHOOL_NAV_MAIN: NavItemConfig[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Students",
    url: "#",
    icon: Users,
    permissions: [PERMISSIONS.students.view, PERMISSIONS.parents.view, PERMISSIONS.admissions.view],
    items: [
      { title: "All Students", url: "/students", permissions: [PERMISSIONS.students.view] },
      { title: "Parents", url: "/parents", permissions: [PERMISSIONS.parents.view] },
      { title: "Admission Enquiries", url: "/admissions", permissions: [PERMISSIONS.admissions.view] },
      { title: "Add Enquiry", url: "/admissions/create-new", permissions: [PERMISSIONS.admissions.create], hidden: true },
      { title: "Today's Follow-ups", url: "/admissions/follow-up", permissions: [PERMISSIONS.admissions.view] },
      { title: "ID / Pick-Up Cards", url: "/students/generate", permissions: [PERMISSIONS.students.view] },
    ],
  },
  {
    title: "Staff",
    url: "/staffs",
    icon: Contact,
    permissions: [PERMISSIONS.staff.view],
  },
  {
    title: "Attendance",
    url: "#",
    icon: ClipboardCheck,
    permissions: [PERMISSIONS.attendance.view, PERMISSIONS.attendance.create, PERMISSIONS.attendance.update],
    items: [
      {
        title: "Student Attendance",
        url: "/attendance/students",
        permissions: [PERMISSIONS.attendance.view, PERMISSIONS.attendance.create],
      },
      {
        title: "Staff Attendance",
        url: "/attendance/staffs",
        permissions: [PERMISSIONS.attendance.view, PERMISSIONS.attendance.create],
      },
      { title: "Gate Passes", url: "/attendance/gate-pass", permissions: [PERMISSIONS.attendance.view] },
      { title: "Student Reports", url: "/attendance/report/students", permissions: [PERMISSIONS.attendance.view] },
      { title: "Staff Reports", url: "/attendance/report/staffs", permissions: [PERMISSIONS.attendance.view] },
    ],
  },
  {
    title: "Academics",
    url: "#",
    icon: FileText,
    permissions: [
      PERMISSIONS.homework.view,
      PERMISSIONS.syllabus.view,
      PERMISSIONS.timetable.view,
      PERMISSIONS.classSubjectTeachers.view,
    ],
    items: [
      { title: "Time Table", url: "/school/timetable", permissions: [PERMISSIONS.timetable.view] },
      { title: "Staff Schedule", url: "/school/timetable/employee", permissions: [PERMISSIONS.timetable.view] },
      { title: "Homework", url: "/school/homework", permissions: [PERMISSIONS.homework.view] },
      { title: "Syllabus", url: "/school/syllabus", permissions: [PERMISSIONS.syllabus.view] },
      { title: "Study Materials", url: "/school/materials", permissions: [PERMISSIONS.syllabus.view] },
      {
        title: "Subject-Teacher Map",
        url: "/school/subject-teacher-map",
        permissions: [PERMISSIONS.classSubjectTeachers.view],
      },
    ],
  },
  {
    title: "Exams & Results",
    url: "#",
    icon: BookOpen,
    permissions: [PERMISSIONS.exams.view, PERMISSIONS.exams.create],
    items: [
      { title: "Exam List", url: "/exam/exams", permissions: [PERMISSIONS.exams.view] },
      { title: "Exam Schedule", url: "/exam/schedule", permissions: [PERMISSIONS.exams.view] },
      { title: "Exam Attendance", url: "/exam/attendance", permissions: [PERMISSIONS.exams.view] },
      { title: "Sitting Plan", url: "/exam/sitting-plan", permissions: [PERMISSIONS.exams.view] },
      { title: "Marks Entry", url: "/result/marks", permissions: [PERMISSIONS.exams.create] },
      { title: "Report Cards", url: "/result/report-cards", permissions: [PERMISSIONS.exams.view] },
    ],
  },
  {
    title: "Fees & Accounts",
    url: "#",
    icon: Wallet,
    permissions: [
      PERMISSIONS.fees.view,
      PERMISSIONS.fees.create,
      PERMISSIONS.fees.approve,
      PERMISSIONS.finance.view,
      PERMISSIONS.finance.create,
      PERMISSIONS.salary.view,
      PERMISSIONS.salary.create,
      PERMISSIONS.salary.process,
    ],
    items: [
      { title: "Fee Payments", url: "/fees/payments", permissions: [PERMISSIONS.fees.view] },
      { title: "Online Payments & Reminders", url: "/fees/online", permissions: [PERMISSIONS.fees.view] },
      { title: "Ledger", url: "/finance/ledger", permissions: [PERMISSIONS.finance.view] },
      { title: "Salary & Payroll", url: "/hr/salary", permissions: [PERMISSIONS.salary.view] },
    ],
  },
  {
    title: "Leave",
    url: "#",
    icon: CalendarDays,
    permissions: [PERMISSIONS.leave.view, PERMISSIONS.leave.approve],
    items: [
      { title: "Leave Applications", url: "/leave/applications", permissions: [PERMISSIONS.leave.view] },
      { title: "Apply Leave", url: "/leave/apply", permissions: [PERMISSIONS.leave.view] },
      { title: "Student Leave", url: "/leave/student", permissions: [PERMISSIONS.leave.approve] },
      { title: "Teacher Leave", url: "/leave/teacher", permissions: [PERMISSIONS.leave.approve] },
      { title: "Leave Balances", url: "/leave/balance", permissions: [PERMISSIONS.leave.approve] },
    ],
  },
  {
    title: "School Setup",
    url: "#",
    icon: GraduationCap,
    permissions: [
      PERMISSIONS.academic_years.create,
      PERMISSIONS.academic_years.update,
      PERMISSIONS.classes.create,
      PERMISSIONS.classes.update,
      PERMISSIONS.subjects.create,
      PERMISSIONS.subjects.update,
      PERMISSIONS.holidays.create,
      PERMISSIONS.holidays.update,
      PERMISSIONS.events.create,
      PERMISSIONS.events.update,
      PERMISSIONS.timetable.view,
      PERMISSIONS.fees.view,
      PERMISSIONS.finance.view,
      PERMISSIONS.exams.create,
      PERMISSIONS.leave.approve,
      PERMISSIONS.admissions.view,
      PERMISSIONS.roles.view,
      PERMISSIONS.roles.create,
      PERMISSIONS.roles.update,
      PERMISSIONS.staff.update,
      PERMISSIONS.settings.update,
    ],
    items: [
      {
        title: "Academic Years",
        url: "/school/academic-years",
        permissions: [PERMISSIONS.academic_years.create, PERMISSIONS.academic_years.update],
      },
      {
        title: "Classes & Sections",
        url: "/school/classes",
        permissions: [PERMISSIONS.classes.create, PERMISSIONS.classes.update],
      },
      {
        title: "Subjects",
        url: "/school/subjects",
        permissions: [PERMISSIONS.subjects.create, PERMISSIONS.subjects.update],
      },
      {
        title: "Holidays & Events",
        url: "/school/holidays-events",
        permissions: [PERMISSIONS.holidays.create, PERMISSIONS.events.create],
      },
      { title: "Day Schedule", url: "/school/timetable/session", permissions: [PERMISSIONS.timetable.view] },
      { title: "Fee Setup", url: "/fees/setup", permissions: [PERMISSIONS.fees.view] },
      { title: "Finance Setup", url: "/finance/setup", permissions: [PERMISSIONS.finance.view] },
      { title: "Exam Grading", url: "/exam/grading", permissions: [PERMISSIONS.exams.create] },
      { title: "Leave Types", url: "/leave/type", permissions: [PERMISSIONS.leave.approve] },
      { title: "Leave Assignment", url: "/leave/assigned", permissions: [PERMISSIONS.leave.approve] },
      { title: "Enquiry Sources", url: "/admissions/source", permissions: [PERMISSIONS.admissions.view] },
      {
        title: "Roles & Permissions",
        url: "/school/roles",
        permissions: [PERMISSIONS.roles.view, PERMISSIONS.roles.create, PERMISSIONS.roles.update],
      },
      { title: "Smart Attendance", url: "/rfid-setup", permissions: [PERMISSIONS.staff.update] },
      { title: "Billing & Invoices", url: "/invoices", permissions: [PERMISSIONS.settings.update] },
    ],
  },
];

export const SCHOOL_NAV_SECONDARY: NavItemConfig[] = [
  {
    title: "Settings",
    icon: Settings,
    url: "/settings",
    permissions: [PERMISSIONS.settings.view],
  },
  {
    title: "Appearance",
    url: "/appearance",
    icon: Palette,
  },
  {
    title: "Get Help",
    url: "/help",
    icon: CircleHelp,
  },
];

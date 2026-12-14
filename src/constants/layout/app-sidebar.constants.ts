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
  Megaphone,
  MessagesSquare,
  Landmark,
  Receipt,
  Wifi,
  UsersRound,
  Contact,
  UserCircle,
} from "lucide-react";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { ROUTES } from "@/constants/app.constants";
import { SCHOOL_SETUP_LINKS, SCHOOL_SETUP_PERMISSIONS } from "@/constants/school-setup.constants";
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

const PLATFORM_NAV_PERMISSIONS: Record<string, PlatformPermissionSlug[]> = {
  "/dashboard": [PLATFORM_PERMISSIONS.dashboard],
  "/schools": [PLATFORM_PERMISSIONS.schools],
  "/subscriptions": [PLATFORM_PERMISSIONS.subscriptions, PLATFORM_PERMISSIONS.subscriptionsManage],
  "/plans": [PLATFORM_PERMISSIONS.plans],
  "/billing": [PLATFORM_PERMISSIONS.billing, PLATFORM_PERMISSIONS.approvePayments],
  "/rfid-inventory": [PLATFORM_PERMISSIONS.rfidInventory],
};

/* ---------------------------------------------------
Every company role other than Super Admin — modules gated by the permissions on the user's profile
--------------------------------------------------- */
export const PLATFORM_ROLE_NAV_MAIN: NavItemConfig[] = SUPER_ADMIN_NAV_MAIN.filter(
  (item) => item.url in PLATFORM_NAV_PERMISSIONS,
).map((item) => ({
  ...item,
  title: item.url === "/dashboard" ? "Dashboard" : item.title,
  permissions: PLATFORM_NAV_PERMISSIONS[item.url],
}));

export const COMPANY_NAV_SECONDARY: NavItemConfig[] = [
  {
    title: "My Profile",
    url: ROUTES.account,
    icon: UserCircle,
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

/* ---------------------------------------------------
School Admin & staff — daily work first; one-time configuration lives on the School Setup page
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
      { title: "Enquiry Sources", url: "/admissions/source", permissions: [PERMISSIONS.admissions.view] },
      { title: "ID / Gate Pass Cards", url: "/students/generate", permissions: [PERMISSIONS.students.view] },
      {
        title: "Promote Students",
        url: "/students/promote",
        permissions: [PERMISSIONS.students.update],
        schoolWide: true,
      },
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
    permissions: [
      PERMISSIONS.attendance.view,
      PERMISSIONS.attendance.create,
      PERMISSIONS.attendance.update,
      PERMISSIONS.staff.view,
    ],
    items: [
      {
        title: "Student Attendance",
        url: "/attendance/students",
        permissions: [PERMISSIONS.attendance.view, PERMISSIONS.attendance.create],
      },
      {
        title: "Staff Attendance",
        url: "/attendance/staffs",
        permissions: [PERMISSIONS.staff.view],
      },
      { title: "Gate Passes", url: "/attendance/gate-pass", permissions: [PERMISSIONS.attendance.view] },
      { title: "Student Reports", url: "/attendance/report/students", permissions: [PERMISSIONS.attendance.view] },
      { title: "Staff Reports", url: "/attendance/report/staffs", permissions: [PERMISSIONS.staff.view] },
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
      { title: "Exam Templates", url: "/exam/templates", permissions: [PERMISSIONS.exams.update], schoolWide: true },
      { title: "Exam Rooms", url: "/exam/hall-details", permissions: [PERMISSIONS.exams.view] },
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
      { title: "Fee Types & Structure", url: "/fees/setup", permissions: [PERMISSIONS.fees.view] },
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
      { title: "Teacher Leave", url: "/leave/teacher", permissions: [PERMISSIONS.leave.approve], schoolWide: true },
      { title: "Leave Balances", url: "/leave/balance", permissions: [PERMISSIONS.leave.approve], schoolWide: true },
    ],
  },
  {
    title: "Messages",
    url: "/messages",
    icon: MessagesSquare,
    permissions: [PERMISSIONS.communications.view],
    showsUnreadMessages: true,
  },
  {
    title: "Notices",
    url: "/notices",
    icon: Megaphone,
    permissions: [PERMISSIONS.communications.view, PERMISSIONS.communications.create],
  },
  {
    title: "School Setup",
    url: ROUTES.schoolSetup,
    icon: GraduationCap,
    permissions: SCHOOL_SETUP_PERMISSIONS,
    items: [
      { title: "School Setup", url: ROUTES.schoolSetup, permissions: SCHOOL_SETUP_PERMISSIONS, hidden: true },
      ...SCHOOL_SETUP_LINKS.map(({ title, url, permissions, schoolWide }) => ({
        title,
        url,
        permissions,
        schoolWide,
        hidden: true,
      })),
    ],
  },
];

export const SCHOOL_NAV_SECONDARY: NavItemConfig[] = [
  {
    title: "Plan & Billing",
    icon: Receipt,
    url: "/invoices",
    permissions: [PERMISSIONS.settings.view],
  },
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

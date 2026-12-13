import {
  BadgePercent,
  BookOpen,
  CalendarClock,
  CalendarCog,
  CalendarDays,
  CalendarRange,
  DoorOpen,
  Landmark,
  Layers,
  type LucideIcon,
  Megaphone,
  Receipt,
  ShieldCheck,
  Sliders,
  UserCheck,
  Wifi,
} from "lucide-react";
import { PERMISSIONS, type AppPermission } from "@/constants/permissions.registry";

export interface SchoolSetupLink {
  title: string;
  description: string;
  url: string;
  icon: LucideIcon;
  permissions: AppPermission[];
  /** Not available to teachers limited to their own sections */
  schoolWide?: boolean;
}

export interface SchoolSetupGroup {
  title: string;
  items: SchoolSetupLink[];
}

export const SCHOOL_SETUP_GROUPS: SchoolSetupGroup[] = [
  {
    title: "Academic structure",
    items: [
      {
        title: "Academic Years",
        description: "Sessions that drive admissions, fees and attendance",
        url: "/school/academic-years",
        icon: CalendarRange,
        permissions: [PERMISSIONS.academic_years.create, PERMISSIONS.academic_years.update],
      },
      {
        title: "Classes & Sections",
        description: "Classes, sections and class teachers",
        url: "/school/classes",
        icon: Layers,
        permissions: [PERMISSIONS.classes.create, PERMISSIONS.classes.update],
      },
      {
        title: "Subjects",
        description: "Subjects taught across classes",
        url: "/school/subjects",
        icon: BookOpen,
        permissions: [PERMISSIONS.subjects.create, PERMISSIONS.subjects.update],
      },
      {
        title: "Holidays & Events",
        description: "School calendar, holidays and events",
        url: "/school/holidays-events",
        icon: CalendarDays,
        permissions: [PERMISSIONS.holidays.create, PERMISSIONS.events.create],
      },
      {
        title: "Day Schedule",
        description: "Periods and breaks that make up the school day",
        url: "/school/timetable/session",
        icon: CalendarClock,
        permissions: [PERMISSIONS.timetable.view],
      },
    ],
  },
  {
    title: "Fees & accounts",
    items: [
      {
        title: "Fee Setup",
        description: "Fee heads, structures and concessions",
        url: "/fees/setup",
        icon: BadgePercent,
        permissions: [PERMISSIONS.fees.view],
      },
      {
        title: "Finance Setup",
        description: "Bank, cash and wallet accounts and categories",
        url: "/finance/setup",
        icon: Landmark,
        permissions: [PERMISSIONS.finance.view],
      },
    ],
  },
  {
    title: "Exams, leave & admissions",
    items: [
      {
        title: "Exam Grading",
        description: "Grade bands used on marks and report cards",
        url: "/exam/grading",
        icon: Sliders,
        permissions: [PERMISSIONS.exams.create],
      },
      {
        title: "Exam Rooms",
        description: "Rooms, capacity and seating layout used for exam seating",
        url: "/exam/hall-details",
        icon: DoorOpen,
        permissions: [PERMISSIONS.exams.create],
      },
      {
        title: "Leave Types",
        description: "Kinds of leave staff and students can apply for",
        url: "/leave/type",
        icon: CalendarCog,
        permissions: [PERMISSIONS.leave.approve],
        schoolWide: true,
      },
      {
        title: "Leave Assignment",
        description: "Leave quotas assigned to staff",
        url: "/leave/assigned",
        icon: UserCheck,
        permissions: [PERMISSIONS.leave.approve],
        schoolWide: true,
      },
      {
        title: "Enquiry Sources",
        description: "Where admission enquiries come from",
        url: "/admissions/source",
        icon: Megaphone,
        permissions: [PERMISSIONS.admissions.view],
      },
    ],
  },
  {
    title: "Access & account",
    items: [
      {
        title: "Roles & Permissions",
        description: "Who can see and change what",
        url: "/school/roles",
        icon: ShieldCheck,
        permissions: [PERMISSIONS.roles.view, PERMISSIONS.roles.create, PERMISSIONS.roles.update],
      },
      {
        title: "Smart Attendance",
        description: "RFID cards and readers for automatic attendance",
        url: "/rfid-setup",
        icon: Wifi,
        permissions: [PERMISSIONS.staff.update],
        schoolWide: true,
      },
      {
        title: "Billing & Invoices",
        description: "Your subscription invoices and payments",
        url: "/invoices",
        icon: Receipt,
        permissions: [PERMISSIONS.settings.update],
      },
    ],
  },
];

export const SCHOOL_SETUP_LINKS = SCHOOL_SETUP_GROUPS.flatMap((group) => group.items);

export const SCHOOL_SETUP_PERMISSIONS = [...new Set(SCHOOL_SETUP_LINKS.flatMap((link) => link.permissions))];

import { EXAM_SCHEDULE_EDIT, EXAM_SITTING_EDIT, PERMISSIONS } from "@/constants/permissions.registry";
import { Role } from "@/types";
import type { NavSubItemConfig } from "@/types/layout/app-sidebar";

export type RouteRule = Pick<NavSubItemConfig, "url" | "permissions" | "schoolWide"> & { roles?: readonly Role[] };

type SetupResource = "classes" | "subjects" | "academic_years";

/** The same setup screens are reachable under both /school and /settings. */
function setupRules(path: string, resource: SetupResource): RouteRule[] {
  return ["/school", "/settings"].flatMap((base) => [
    { url: `${base}/${path}`, permissions: [PERMISSIONS[resource].create, PERMISSIONS[resource].update] },
    { url: `${base}/${path}/new`, permissions: [PERMISSIONS[resource].create] },
    { url: `${base}/${path}/edit`, permissions: [PERMISSIONS[resource].update] },
  ]);
}

/** Screens that need more than the permission of the list they sit under, or that the sidebar doesn't list. */
export const SCHOOL_ROUTE_RULES: RouteRule[] = [
  { url: "/students/create-new", permissions: [PERMISSIONS.students.create] },
  { url: "/staffs/create-new", permissions: [PERMISSIONS.staff.create] },
  { url: "/admissions/source/create-new", permissions: [PERMISSIONS.admissions.create] },
  { url: "/attendance", permissions: [PERMISSIONS.attendance.view, PERMISSIONS.attendance.create] },

  ...setupRules("classes", "classes"),
  ...setupRules("subjects", "subjects"),
  ...setupRules("academic-years", "academic_years"),
  { url: "/school/holidays-events/create-new", permissions: [PERMISSIONS.events.create] },
  { url: "/settings/holidays-events", permissions: [PERMISSIONS.holidays.create, PERMISSIONS.events.create] },
  { url: "/settings/holidays-events/create-new", permissions: [PERMISSIONS.events.create] },
  { url: "/school/roles/create-new", permissions: [PERMISSIONS.roles.create] },
  { url: "/settings/academic-year-rollover", permissions: [PERMISSIONS.academic_years.update], schoolWide: true },
  { url: "/settings/notification-rules", permissions: [PERMISSIONS.schoolSettings.view] },
  { url: "/settings/audit-log", permissions: [PERMISSIONS.schoolSettings.view] },
  { url: "/settings/backup", roles: [Role.SCHOOL_ADMIN] },
  { url: "/settings/data-import", permissions: [PERMISSIONS.settings.view], schoolWide: true },

  { url: "/school/homework/new", permissions: [PERMISSIONS.homework.create] },
  { url: "/school/homework/edit", permissions: [PERMISSIONS.homework.update] },
  { url: "/school/syllabus/new", permissions: [PERMISSIONS.syllabus.create] },
  { url: "/school/syllabus/edit", permissions: [PERMISSIONS.syllabus.update] },
  { url: "/school/materials/new", permissions: [PERMISSIONS.syllabus.create] },
  { url: "/school/materials/edit", permissions: [PERMISSIONS.syllabus.update] },
  { url: "/school/timetable/new", permissions: [PERMISSIONS.timetable.create] },
  { url: "/school/timetable/edit", permissions: [PERMISSIONS.timetable.update] },

  { url: "/exam/exams/new", permissions: [PERMISSIONS.exams.create] },
  { url: "/exam/schedule/create-new", permissions: EXAM_SCHEDULE_EDIT },
  { url: "/exam/grading/create-new", permissions: [PERMISSIONS.exams.update] },
  { url: "/exam/hall-details/create-new", permissions: [PERMISSIONS.exams.update] },
  { url: "/exam/sitting-plan/create-new", permissions: EXAM_SITTING_EDIT },
  { url: "/exam/attendance/create-new", permissions: [PERMISSIONS.exams.create] },
  { url: "/exam/admit-card", permissions: [PERMISSIONS.exams.view] },

  { url: "/leave/policy", permissions: [PERMISSIONS.leave.approve], schoolWide: true },
  { url: "/leave-employee", permissions: [PERMISSIONS.leave.view] },
  { url: "/leave-employee/policy", permissions: [PERMISSIONS.leave.approve], schoolWide: true },
  { url: "/hr/shifts", permissions: [PERMISSIONS.staffShifts.view], schoolWide: true },
];

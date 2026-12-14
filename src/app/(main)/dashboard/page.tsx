"use client";

import { SeatAlert } from "@/components/school/SeatAlert";
import { Div } from "@/components/ui";
import { useDashboardVariant } from "@/hooks/useDashboardShared";
import { SuperAdminDashboard } from "./SuperAdminDashboard";
import { TeacherDashboard } from "./TeacherDashboard";
import { SchoolAdminDashboard } from "./SchoolAdminDashboard";

export default function DashboardPage() {
  const variant = useDashboardVariant();

  if (variant === "platform") return <SuperAdminDashboard />;
  if (variant === "teacher") return <TeacherDashboard />;
  return (
    <Div type="col" gap="md">
      <SeatAlert />
      <SchoolAdminDashboard />
    </Div>
  );
}

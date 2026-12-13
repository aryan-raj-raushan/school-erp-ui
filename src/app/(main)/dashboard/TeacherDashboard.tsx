"use client";

import { BookOpen, CalendarRange, LayoutGrid, UserCheck } from "lucide-react";
import { ROUTES } from "@/constants";
import { useTeacherDashboardPage } from "@/hooks/useTeacherDashboardPage";
import { PunchInCard } from "@/components/attendance/PunchInCard";
import {
  ActionGrid,
  AgendaList,
  BentoGrid,
  DashboardError,
  DashboardShell,
  DashboardSkeleton,
  DashboardTopBar,
  Panel,
  RingGauge,
  SegmentBar,
  StatStrip,
} from "@/components/ui/dashboard";

export function TeacherDashboard() {
  const vm = useTeacherDashboardPage();
  const { attendance } = vm;

  return (
    <DashboardShell onRefresh={vm.refresh}>
      <DashboardTopBar overline={vm.overline} title={vm.title}>
        <PunchInCard variant="compact" />
      </DashboardTopBar>

      <div className="md:hidden">
        <PunchInCard />
      </div>

      {vm.error && <DashboardError message="Couldn't load your dashboard. Please try again." />}

      {vm.isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          {vm.stats.length > 0 && <StatStrip stats={vm.stats} />}

          <BentoGrid>
            {vm.showAttendance && (
              <Panel title="Attendance today" icon={UserCheck} href="/attendance/students" className="@4xl/dash:col-span-4">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 @[17rem]:flex-row @[17rem]:gap-5">
                  <RingGauge
                    percent={attendance.rate}
                    value={attendance.rate != null ? `${attendance.rate}%` : "—"}
                    caption={`${attendance.total} marked`}
                    className="w-24 @[17rem]:w-28 short:w-24"
                  />
                  <div className="w-full min-w-0 flex-1">
                    {attendance.segments.length > 0 ? (
                      <SegmentBar segments={attendance.segments} />
                    ) : (
                      <p className="text-xs text-muted-foreground">Attendance not marked yet</p>
                    )}
                  </div>
                </div>
              </Panel>
            )}

            {vm.actions.length > 0 && (
              <Panel title="Quick actions" icon={LayoutGrid} className="@4xl/dash:col-span-4" bodyClassName="justify-center">
                <ActionGrid actions={vm.actions} />
              </Panel>
            )}

            <Panel title="Coming up" icon={CalendarRange} className="min-h-[320px] @2xl/dash:col-span-2 @4xl/dash:col-span-4 @4xl/dash:row-span-2 @4xl/dash:min-h-0">
              <AgendaList items={vm.upcoming} emptyText="No exams or events scheduled" />
            </Panel>

            {vm.showHomework && (
              <Panel title="My recent homework" icon={BookOpen} href={ROUTES.homework} className="min-h-[240px] @2xl/dash:col-span-2 @4xl/dash:col-span-8 @4xl/dash:min-h-0">
                <AgendaList items={vm.homework} emptyText="You haven't assigned homework yet" />
              </Panel>
            )}
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

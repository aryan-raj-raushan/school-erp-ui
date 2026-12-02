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
        <DashboardSkeleton stats={5} />
      ) : (
        <>
          <StatStrip stats={vm.stats} />

          <BentoGrid>
            <Panel title="Attendance today" icon={UserCheck} href="/attendance/students" className="lg:col-span-4">
              <div className="flex flex-1 items-center gap-5">
                <RingGauge
                  percent={attendance.rate}
                  value={attendance.rate != null ? `${attendance.rate}%` : "—"}
                  caption={`${attendance.total} marked`}
                  size={112}
                />
                <div className="min-w-0 flex-1">
                  {attendance.segments.length > 0 ? (
                    <SegmentBar segments={attendance.segments} />
                  ) : (
                    <p className="text-xs text-muted-foreground">Attendance not marked yet</p>
                  )}
                </div>
              </div>
            </Panel>

            <Panel title="Quick actions" icon={LayoutGrid} className="lg:col-span-4" bodyClassName="justify-center">
              <ActionGrid actions={vm.actions} />
            </Panel>

            <Panel title="Coming up" icon={CalendarRange} className="min-h-[320px] md:col-span-2 lg:col-span-4 lg:row-span-2 lg:min-h-0">
              <AgendaList items={vm.upcoming} emptyText="No exams or events scheduled" />
            </Panel>

            <Panel title="My recent homework" icon={BookOpen} href={ROUTES.homework} className="min-h-[240px] md:col-span-2 lg:col-span-8 lg:min-h-0">
              <AgendaList items={vm.homework} emptyText="You haven't assigned homework yet" columns />
            </Panel>
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

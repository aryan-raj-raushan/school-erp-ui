"use client";

import { CalendarRange, IndianRupee, LayoutGrid, PieChart, School, UserCheck } from "lucide-react";
import { ROUTES } from "@/constants";
import { useAdminDashboardPage } from "@/hooks/useAdminDashboardPage";
import { SetupChecklist } from "@/components/onboarding/SetupChecklist";
import { PunchInCard } from "@/components/attendance/PunchInCard";
import {
  ActionGrid,
  AgendaTabs,
  BentoGrid,
  ColumnChart,
  DashboardError,
  DashboardShell,
  DashboardSkeleton,
  DashboardTopBar,
  HalfGauge,
  MetricList,
  MetricRow,
  Panel,
  PanelEmpty,
  RingGauge,
  SectionLabel,
  SegmentBar,
  StatStrip,
  WeekBars,
} from "@/components/ui/dashboard";

export function SchoolAdminDashboard() {
  const vm = useAdminDashboardPage();
  const { attendance, fees } = vm;

  return (
    <DashboardShell onRefresh={vm.refresh}>
      <DashboardTopBar overline={vm.overline} title={vm.title}>
        <PunchInCard variant="compact" />
      </DashboardTopBar>

      <div className="md:hidden">
        <PunchInCard />
      </div>

      {vm.show.setupChecklist && <SetupChecklist />}

      {vm.error && <DashboardError message="Couldn't load the latest numbers. Pull to refresh or try again." />}

      {vm.isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatStrip stats={vm.stats} />

          <BentoGrid>
            {vm.show.attendance && (
              <Panel
                title="Attendance today"
                icon={UserCheck}
                href="/attendance/students"
                className="@2xl/dash:col-span-2 @4xl/dash:col-span-5"
              >
                <div className="flex min-h-0 flex-1 flex-col gap-4 @sm:flex-row">
                  <div className="flex shrink-0 items-center gap-4 @sm:w-40 @sm:flex-col @sm:items-start @sm:justify-center">
                    <RingGauge
                      percent={attendance.rate}
                      value={attendance.rate != null ? `${attendance.rate}%` : "—"}
                      caption="present"
                      className="w-[88px] short:w-[76px] @4xl/dash:w-24 min-[1700px]:w-28"
                    />
                    <div className="min-w-0 flex-1 @sm:w-full @sm:flex-none">
                      {attendance.segments.length > 0 ? (
                        <SegmentBar segments={attendance.segments} />
                      ) : (
                        <p className="text-xs text-muted-foreground">Attendance not marked yet</p>
                      )}
                    </div>
                  </div>
                  <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <SectionLabel>Last 7 days</SectionLabel>
                    {attendance.trend.length > 0 ? <WeekBars data={attendance.trend} /> : <PanelEmpty text="No attendance history yet" />}
                  </div>
                </div>
              </Panel>
            )}

            {vm.show.fees && (
              <Panel title="Fee collection" icon={IndianRupee} href="/fees/payments" className="@4xl/dash:col-span-4">
                <div className="flex flex-1 flex-col items-center gap-3 pb-3 @[17.5rem]:flex-row @[17.5rem]:gap-4 short:pb-2">
                  <HalfGauge percent={fees.percent} value={`${fees.percent}%`} caption="collected" />
                  <MetricList metrics={fees.metrics} />
                </div>
                {vm.show.finance && <MetricRow metrics={fees.finance} />}
              </Panel>
            )}

            {vm.show.students && (
              <Panel title="Students by class" icon={School} href={ROUTES.classes} className="@4xl/dash:col-span-5 @4xl/dash:row-start-2">
                {vm.classRows.length > 0 ? <ColumnChart rows={vm.classRows} name="Students" /> : <PanelEmpty text="No students enrolled yet" />}
              </Panel>
            )}

            <div className="flex min-h-0 flex-col gap-3 @2xl/dash:col-span-2 @2xl/dash:grid @2xl/dash:grid-cols-2 @4xl/dash:col-span-3 @4xl/dash:row-span-2 @4xl/dash:flex short:gap-2.5">
              {vm.actions.length > 0 && (
                <Panel title="Quick actions" icon={LayoutGrid} className="shrink-0" bodyClassName="justify-center">
                  <ActionGrid actions={vm.actions} />
                </Panel>
              )}
              <Panel title="Coming up" icon={CalendarRange} className="min-h-[320px] @4xl/dash:min-h-0 @4xl/dash:flex-1">
                <AgendaTabs
                  tabs={[
                    { value: "exams", label: "Exams", items: vm.agenda.exams, emptyText: "No upcoming exams" },
                    { value: "events", label: "Events", items: vm.agenda.events, emptyText: "Nothing scheduled" },
                    { value: "homework", label: "Homework", items: vm.agenda.homework, emptyText: "No recent homework" },
                  ]}
                />
              </Panel>
            </div>

            {(vm.show.students || vm.show.admissions) && (
              <Panel title="Student mix" icon={PieChart} className="@2xl/dash:col-span-2 @4xl/dash:col-span-4 @4xl/dash:row-start-2">
                <div className="grid flex-1 content-around gap-4 @lg:grid-cols-2 @lg:content-center">
                  {vm.show.students && (
                    <div>
                      <SectionLabel>Gender</SectionLabel>
                      {vm.gender.length > 0 ? <SegmentBar segments={vm.gender} /> : <p className="text-xs text-muted-foreground">No data yet</p>}
                    </div>
                  )}
                  {vm.show.admissions && (
                    <div>
                      <SectionLabel>Admission enquiries</SectionLabel>
                      {vm.admissions.length > 0 ? <SegmentBar segments={vm.admissions} /> : <p className="text-xs text-muted-foreground">No enquiries yet</p>}
                    </div>
                  )}
                </div>
              </Panel>
            )}
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

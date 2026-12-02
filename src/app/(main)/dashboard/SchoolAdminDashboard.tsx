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
  Panel,
  PanelEmpty,
  RingGauge,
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

      <SetupChecklist />

      {vm.error && <DashboardError message="Couldn't load the latest numbers. Pull to refresh or try again." />}

      {vm.isLoading ? (
        <DashboardSkeleton stats={7} />
      ) : (
        <>
          <StatStrip stats={vm.stats} />

          <BentoGrid>
            <Panel title="Attendance today" icon={UserCheck} href="/attendance/students" className="md:col-span-2 lg:col-span-5">
              <div className="flex min-h-0 flex-1 flex-col gap-4 sm:flex-row">
                <div className="flex shrink-0 items-center gap-4 sm:w-40 sm:flex-col sm:items-start sm:justify-center">
                  <RingGauge
                    percent={attendance.rate}
                    value={attendance.rate != null ? `${attendance.rate}%` : "—"}
                    caption="present"
                    size={92}
                  />
                  <div className="min-w-0 flex-1 sm:w-full sm:flex-none">
                    {attendance.segments.length > 0 ? (
                      <SegmentBar segments={attendance.segments} />
                    ) : (
                      <p className="text-xs text-muted-foreground">Attendance not marked yet</p>
                    )}
                  </div>
                </div>
                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Last 7 days</p>
                  {attendance.trend.length > 0 ? <WeekBars data={attendance.trend} /> : <PanelEmpty text="No attendance history yet" />}
                </div>
              </div>
            </Panel>

            <Panel title="Fee collection" icon={IndianRupee} href="/fees/payments" className="lg:col-span-4">
              <div className="flex flex-1 items-center gap-4">
                <HalfGauge percent={fees.percent} value={`${fees.percent}%`} caption="collected" />
                <MetricList metrics={fees.metrics} />
              </div>
              <div className="mt-3 grid shrink-0 grid-cols-3 gap-2 border-t border-[var(--dash-border)] pt-3">
                {fees.finance.map((m) => (
                  <div key={m.label} className="min-w-0">
                    <p className="truncate text-[11px] text-muted-foreground">{m.label}</p>
                    <p className="truncate text-sm font-semibold tabular-nums">{m.value}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="flex min-h-0 flex-col gap-3 md:col-span-2 lg:col-span-3 lg:row-span-2">
              <Panel title="Quick actions" icon={LayoutGrid} className="shrink-0">
                <ActionGrid actions={vm.actions} />
              </Panel>
              <Panel title="Coming up" icon={CalendarRange} className="min-h-[320px] lg:min-h-0 lg:flex-1">
                <AgendaTabs
                  tabs={[
                    { value: "exams", label: "Exams", items: vm.agenda.exams, emptyText: "No upcoming exams" },
                    { value: "events", label: "Events", items: vm.agenda.events, emptyText: "Nothing scheduled" },
                    { value: "homework", label: "Homework", items: vm.agenda.homework, emptyText: "No recent homework" },
                  ]}
                />
              </Panel>
            </div>

            <Panel title="Students by class" icon={School} href={ROUTES.classes} className="lg:col-span-5">
              {vm.classRows.length > 0 ? <ColumnChart rows={vm.classRows} name="Students" /> : <PanelEmpty text="No students enrolled yet" />}
            </Panel>

            <Panel title="Student mix" icon={PieChart} className="lg:col-span-4" bodyClassName="justify-around gap-4">
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Gender</p>
                {vm.gender.length > 0 ? <SegmentBar segments={vm.gender} /> : <p className="text-xs text-muted-foreground">No data yet</p>}
              </div>
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Admission enquiries</p>
                {vm.admissions.length > 0 ? <SegmentBar segments={vm.admissions} /> : <p className="text-xs text-muted-foreground">No enquiries yet</p>}
              </div>
            </Panel>
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

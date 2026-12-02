"use client";

import Link from "next/link";
import { BookOpen, CalendarCheck, CalendarRange, CircleCheck, LayoutGrid, Receipt } from "lucide-react";
import { useParentPortalPage } from "@/hooks/useParentPortalPage";
import { SupportContactChip, SupportContactPanel } from "@/components/layout/SupportContact";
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

export default function ParentPortalPage() {
  const vm = useParentPortalPage();
  const { attendance, fees } = vm;

  return (
    <div className="px-4 md:px-6">
      <DashboardShell bottomGap={16}>
        <DashboardTopBar overline={vm.overline} title={vm.title}>
          <SupportContactChip />
        </DashboardTopBar>

        <SupportContactPanel className="md:hidden" />

        {vm.error && <DashboardError message="Couldn't load the dashboard. Please try again." />}

        {vm.isLoading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <StatStrip stats={vm.stats} />

            <BentoGrid>
              <Panel title="Attendance" icon={CalendarCheck} href={attendance.href} className="@4xl/dash:col-span-4">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 @[17rem]:flex-row @[17rem]:gap-5">
                  <RingGauge
                    percent={attendance.percent}
                    value={attendance.percent != null ? `${attendance.percent}%` : "—"}
                    caption={`${attendance.days} days`}
                    className="w-24 @[17rem]:w-28 short:w-24"
                  />
                  <div className="w-full min-w-0 flex-1">
                    {attendance.days > 0 ? (
                      <SegmentBar segments={attendance.split} />
                    ) : (
                      <p className="text-xs text-muted-foreground">No attendance recorded yet</p>
                    )}
                  </div>
                </div>
              </Panel>

              <Panel title="Fees" icon={Receipt} href={fees.href} className="@4xl/dash:col-span-4" bodyClassName="justify-center">
                {fees.count > 0 ? (
                  <div className="flex flex-col gap-3">
                    <div>
                      <p className="text-3xl font-semibold tabular-nums text-rose-600 dark:text-rose-400">{fees.amount}</p>
                      <p className="text-xs text-muted-foreground">due across {fees.count} bill(s)</p>
                    </div>
                    <Link
                      href={fees.href}
                      className="inline-flex h-10 w-fit items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      View & pay
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <CircleCheck size={24} />
                    </span>
                    <div>
                      <p className="text-base font-semibold">All fees paid</p>
                      <p className="text-xs text-muted-foreground">Nothing pending right now</p>
                    </div>
                  </div>
                )}
              </Panel>

              <Panel title="Coming up" icon={CalendarRange} className="min-h-[320px] @2xl/dash:col-span-2 @4xl/dash:col-span-4 @4xl/dash:row-span-2 @4xl/dash:min-h-0">
                <AgendaList items={vm.upcoming} emptyText="No exams or events coming up" />
              </Panel>

              <Panel title="Recent homework" icon={BookOpen} href={vm.homeworkHref} className="min-h-[240px] @4xl/dash:col-span-5 @4xl/dash:min-h-0">
                <AgendaList items={vm.homework} emptyText="No homework assigned recently" />
              </Panel>

              <Panel title="Shortcuts" icon={LayoutGrid} className="@4xl/dash:col-span-3" bodyClassName="justify-center">
                <ActionGrid actions={vm.actions} />
              </Panel>
            </BentoGrid>
          </>
        )}
      </DashboardShell>
    </div>
  );
}

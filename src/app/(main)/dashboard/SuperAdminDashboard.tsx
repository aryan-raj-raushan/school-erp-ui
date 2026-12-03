"use client";

import Link from "next/link";
import { Building2, CalendarClock, ChevronRight, CircleAlert, IndianRupee, LayoutGrid, PieChart, School } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { fmtRupees } from "@/lib/dashboard.utils";
import { usePlatformDashboardPage, type PlatformAlert } from "@/hooks/usePlatformDashboardPage";
import {
  ActionGrid,
  AgendaList,
  BentoGrid,
  ColumnChart,
  DashboardError,
  DashboardShell,
  DashboardSkeleton,
  DashboardTopBar,
  MetricList,
  MetricRow,
  Panel,
  PanelEmpty,
  RingGauge,
  SegmentBar,
  StatStrip,
} from "@/components/ui/dashboard";

const UNAVAILABLE = "Not available yet — update the API to see this";

const ALERT_TONE: Record<PlatformAlert["tone"], string> = {
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};

function AlertList({ alerts }: { alerts: PlatformAlert[] }) {
  if (alerts.every((a) => a.count === 0)) {
    return <PanelEmpty text="Nothing needs attention — billing and renewals are all clear" />;
  }
  return (
    <ul className="-mx-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1 [scrollbar-width:thin] short:gap-0 [&>li:first-child]:mt-auto [&>li:last-child]:mb-auto">
      {alerts.map((a) => (
        <li key={a.key}>
          <Link
            href={a.href}
            className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-muted/50 short:py-1"
          >
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold tabular-nums short:h-8 short:w-8 short:text-sm",
                a.count > 0 ? ALERT_TONE[a.tone] : "bg-muted text-muted-foreground",
              )}
            >
              {a.count}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate text-sm font-medium", a.count === 0 && "text-muted-foreground")}>{a.label}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{a.detail}</span>
            </span>
            <ChevronRight size={15} className="shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SuperAdminDashboard() {
  const vm = usePlatformDashboardPage();
  const { activation } = vm;

  return (
    <DashboardShell onRefresh={vm.refresh}>
      <DashboardTopBar overline={vm.overline} title={vm.title} />

      {vm.error && <DashboardError message="Couldn't load the latest numbers. Pull to refresh or try again." />}

      {vm.isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatStrip stats={vm.stats} />

          {/*
            DOM order is the mobile order (activation, attention, actions first). On wide screens every panel
            is placed explicitly on a 12-column × 4-row grid so the dashboard fills the screen without gaps:
              row 1–2: Collections (5) · School activation (3) · Needs attention (4)
              row 3–4: Recent schools (4) · Renewals (4) · Plan mix / Quick actions (4)
          */}
          <BentoGrid className="@4xl/dash:grid-rows-4">
            <Panel
              title="School activation"
              icon={Building2}
              href={ROUTES.schools}
              className="@4xl/dash:col-span-3 @4xl/dash:col-start-6 @4xl/dash:row-span-2 @4xl/dash:row-start-1"
            >
              <div className="flex flex-1 flex-col items-center justify-center gap-4 @[17rem]:flex-row @[17rem]:gap-5 @4xl/dash:flex-col @4xl/dash:gap-3">
                <RingGauge
                  percent={activation.percent}
                  value={activation.percent != null ? `${activation.percent}%` : "—"}
                  caption="active"
                  className="w-28 @[22rem]:w-32 @4xl/dash:w-24 short:@4xl/dash:w-20 min-[1700px]:w-28"
                />
                <div className="flex w-full min-w-0 flex-1 flex-col justify-center gap-2 @4xl/dash:flex-none">
                  <SegmentBar
                    segments={[
                      { label: "active", value: activation.active, color: "#10b981" },
                      { label: "inactive", value: activation.inactive, color: "#94a3b8" },
                    ]}
                  />
                  {vm.detailed && (
                    <div className="@4xl/dash:short:hidden">
                      <MetricList metrics={activation.metrics} />
                    </div>
                  )}
                </div>
              </div>
            </Panel>

            <Panel
              title="Needs attention"
              icon={CircleAlert}
              className="@4xl/dash:col-span-4 @4xl/dash:col-start-9 @4xl/dash:row-span-2 @4xl/dash:row-start-1"
            >
              <AlertList alerts={vm.alerts} />
            </Panel>

            <Panel
              title="Quick actions"
              icon={LayoutGrid}
              className="@4xl/dash:col-span-4 @4xl/dash:col-start-9 @4xl/dash:row-span-1 @4xl/dash:row-start-4"
              bodyClassName="justify-center"
            >
              <ActionGrid actions={vm.actions} className="@4xl/dash:grid-cols-4 @4xl/dash:gap-1 @4xl/dash:[&_a]:px-0 @4xl/dash:[&_a]:py-1 @4xl/dash:[&_a>span:last-child]:text-[10.5px] @4xl/dash:[&_a>span:last-child]:tracking-tight short:@4xl/dash:[&_a>span:last-child]:text-[10px]" />
            </Panel>

            <Panel
              title="Collections"
              icon={IndianRupee}
              href="/billing"
              action={
                vm.revenueDelta ? (
                  <span className="ml-auto shrink-0 truncate rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {vm.revenueDelta}
                  </span>
                ) : undefined
              }
              className="@2xl/dash:col-span-2 @4xl/dash:col-span-5 @4xl/dash:col-start-1 @4xl/dash:row-span-2 @4xl/dash:row-start-1"
            >
              {!vm.detailed ? (
                <PanelEmpty text={UNAVAILABLE} />
              ) : (
                <>
                  {vm.revenueHasData ? (
                    <ColumnChart rows={vm.revenue} name="Collected" format={fmtRupees} />
                  ) : (
                    <PanelEmpty text="No payments collected in the last 6 months" />
                  )}
                  <div className="mt-3">
                    <MetricRow metrics={vm.revenueMetrics} />
                  </div>
                </>
              )}
            </Panel>

            <Panel
              title="Renewals due"
              icon={CalendarClock}
              href={ROUTES.subscriptions}
              className="@4xl/dash:col-span-4 @4xl/dash:col-start-5 @4xl/dash:row-span-2 @4xl/dash:row-start-3"
            >
              {vm.detailed ? (
                <AgendaList items={vm.renewals} emptyText="No subscriptions end in the next 30 days" />
              ) : (
                <PanelEmpty text={UNAVAILABLE} />
              )}
            </Panel>

            <Panel
              title="Recent schools"
              icon={School}
              href={ROUTES.schools}
              className="@4xl/dash:col-span-4 @4xl/dash:col-start-1 @4xl/dash:row-span-2 @4xl/dash:row-start-3"
            >
              {vm.detailed ? (
                <AgendaList items={vm.recentSchools} emptyText="No schools onboarded yet" />
              ) : (
                <PanelEmpty text={UNAVAILABLE} />
              )}
            </Panel>

            <Panel
              title="Plan mix"
              icon={PieChart}
              href={ROUTES.subscriptions}
              className="@4xl/dash:col-span-4 @4xl/dash:col-start-9 @4xl/dash:row-span-1 @4xl/dash:row-start-3"
              bodyClassName="justify-center"
            >
              {!vm.detailed ? (
                <PanelEmpty text={UNAVAILABLE} />
              ) : vm.planMix.length > 0 ? (
                <SegmentBar segments={vm.planMix} />
              ) : (
                <PanelEmpty text="No active subscriptions yet" />
              )}
            </Panel>
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

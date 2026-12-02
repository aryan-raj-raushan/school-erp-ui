"use client";

import Link from "next/link";
import { Building2, CircleAlert, LayoutGrid } from "lucide-react";
import { ROUTES } from "@/constants";
import { usePlatformDashboardPage } from "@/hooks/usePlatformDashboardPage";
import {
  ActionGrid,
  BentoGrid,
  DashboardShell,
  DashboardSkeleton,
  DashboardTopBar,
  Panel,
  PanelEmpty,
  RingGauge,
  SegmentBar,
  StatStrip,
} from "@/components/ui/dashboard";

export function SuperAdminDashboard() {
  const vm = usePlatformDashboardPage();
  const { activation } = vm;

  return (
    <DashboardShell onRefresh={vm.refresh}>
      <DashboardTopBar overline={vm.overline} title={vm.title} />

      {vm.isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatStrip stats={vm.stats} />

          <BentoGrid className="@4xl/dash:grid-rows-1">
            <Panel title="School activation" icon={Building2} href={ROUTES.schools} className="@4xl/dash:col-span-4">
              <div className="flex flex-1 flex-col items-center justify-center gap-4 @[17rem]:flex-row @[17rem]:gap-5">
                <RingGauge
                  percent={activation.percent}
                  value={activation.percent != null ? `${activation.percent}%` : "—"}
                  caption="active"
                  className="w-28 @[22rem]:w-32"
                />
                <div className="w-full min-w-0 flex-1">
                  <SegmentBar
                    segments={[
                      { label: "active", value: activation.active, color: "#10b981" },
                      { label: "inactive", value: activation.inactive, color: "#94a3b8" },
                    ]}
                  />
                </div>
              </div>
            </Panel>

            <Panel title="Needs attention" icon={CircleAlert} href="/billing" className="@4xl/dash:col-span-4" bodyClassName="justify-center">
              {vm.overdue > 0 ? (
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-4xl font-semibold tabular-nums text-rose-600 dark:text-rose-400">{vm.overdue}</p>
                    <p className="text-xs text-muted-foreground">invoices overdue across {vm.subscriptions} active subscriptions</p>
                  </div>
                  <Link
                    href="/billing"
                    className="inline-flex h-10 w-fit items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Follow up
                  </Link>
                </div>
              ) : (
                <PanelEmpty text="No overdue invoices — billing is all clear" />
              )}
            </Panel>

            <Panel title="Quick actions" icon={LayoutGrid} className="@2xl/dash:col-span-2 @4xl/dash:col-span-4" bodyClassName="justify-center">
              <ActionGrid actions={vm.actions} />
            </Panel>
          </BentoGrid>
        </>
      )}
    </DashboardShell>
  );
}

"use client";

import { useNotificationRules } from "@/hooks/useNotificationRules";
import {
  Button,
  type ColumnDef,
  DataTable,
  Div,
  P,
  PageCol,
  PageHeader,
  ResponsiveSelect,
  Spinner,
} from "@/components/ui";
import type { NotificationChannel, NotificationRule } from "@/types";
import { useIsMobile } from "@/hooks/use-mobile";
import { NotificationRulesMobile } from "@/components/settings/NotificationRulesMobile";
import {
  NOTIFICATION_CHANNEL_OPTIONS,
  NOTIFICATION_EVENTS,
  NOTIFICATION_RULES_PAGE as PAGE,
} from "@/constants/notification-rules.constants";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { usePermissions } from "@/hooks/usePermissions";

type EventRow = (typeof NOTIFICATION_EVENTS)[number];
type Switch = "notify_parent" | "notify_teacher" | "is_active";

export default function NotificationRulesPage() {
  const isMobile = useIsMobile();
  const { rules, isLoading, savingEvent, updateRule } = useNotificationRules();
  const canUpdate = usePermissions().hasPermission(PERMISSIONS.schoolSettings.update);

  const findRule = ({ event }: EventRow): Partial<NotificationRule> => rules.find((r) => r.event_type === event) ?? {};

  function switchCell(row: EventRow, field: Switch, on: string, off: string) {
    const isOn = !!findRule(row)[field];
    return (
      <Button
        size="sm"
        variant={isOn ? "default" : "outline"}
        loading={savingEvent === row.event}
        disabled={!canUpdate}
        onClick={() => updateRule(row.event, { [field]: !isOn })}
      >
        {isOn ? on : off}
      </Button>
    );
  }

  if (isLoading) {
    return (
      <Div type="row" justify="center" className="py-20">
        <Spinner />
      </Div>
    );
  }

  if (isMobile) {
    return <NotificationRulesMobile rules={rules} savingEvent={savingEvent} readOnly={!canUpdate} onUpdate={updateRule} />;
  }

  const columns: ColumnDef<EventRow>[] = [
    { header: "Event", accessorKey: "label" },
    { header: "Parent", id: "parent", cell: ({ row }) => switchCell(row.original, "notify_parent", "ON", "OFF") },
    {
      header: "Staff",
      id: "teacher",
      cell: ({ row }) => (
        <Div type="col" gap="xs" align="start">
          {switchCell(row.original, "notify_teacher", "ON", "OFF")}
          <P color="muted" size="xs">{row.original.staffHint}</P>
        </Div>
      ),
    },
    {
      header: "Sent by",
      id: "channel",
      cell: ({ row }) => (
        <ResponsiveSelect
          value={findRule(row.original).channel ?? "PUSH"}
          disabled={!canUpdate || savingEvent === row.original.event}
          options={NOTIFICATION_CHANNEL_OPTIONS}
          onChange={(e) => updateRule(row.original.event, { channel: e.target.value as NotificationChannel })}
        />
      ),
    },
    { header: "Active", id: "active", cell: ({ row }) => switchCell(row.original, "is_active", "Active", "Inactive") },
  ];

  return (
    <PageCol>
      <PageHeader title={PAGE.title} subtitle={PAGE.subtitle} />
      <DataTable columns={columns} data={NOTIFICATION_EVENTS} />
      {canUpdate && <P>{PAGE.saved}</P>}
    </PageCol>
  );
}

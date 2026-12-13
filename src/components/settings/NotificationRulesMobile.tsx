"use client";

import { DetailSection, MobileSelectField, ToggleRow } from "@/components/ui";
import {
  NOTIFICATION_CHANNEL_OPTIONS,
  NOTIFICATION_EVENTS,
  NOTIFICATION_RULES_PAGE as PAGE,
} from "@/constants/notification-rules.constants";
import type { NotificationChannel, NotificationEvent, NotificationRule } from "@/types";

type RulePatch = Partial<Pick<NotificationRule, "notify_parent" | "notify_teacher" | "is_active" | "channel">>;

export interface NotificationRulesMobileProps {
  rules: ReadonlyArray<NotificationRule>;
  savingEvent: string | null;
  readOnly: boolean;
  onUpdate: (event: NotificationEvent, patch: RulePatch) => void;
}

/** One collapsible card per event; each switch saves immediately, like the desktop table. */
export function NotificationRulesMobile({ rules, savingEvent, readOnly, onUpdate }: NotificationRulesMobileProps) {
  return (
    <div className="flex flex-col gap-3 pt-3">
      <p className="px-1 text-xs text-muted-foreground">{PAGE.subtitle}</p>
      {NOTIFICATION_EVENTS.map(({ event, label, staffHint }) => {
        const rule = rules.find((r) => r.event_type === event);
        const disabled = readOnly || savingEvent === event;
        return (
          <DetailSection key={event} title={label} defaultOpen={false}>
            <div className="flex flex-col gap-3">
              <ToggleRow
                label="Active"
                description="Send notifications for this event"
                checked={Boolean(rule?.is_active)}
                disabled={disabled}
                onChange={(value) => onUpdate(event, { is_active: value })}
              />
              <ToggleRow
                label="Notify parent"
                checked={Boolean(rule?.notify_parent)}
                disabled={disabled}
                onChange={(value) => onUpdate(event, { notify_parent: value })}
              />
              <ToggleRow
                label="Notify staff"
                description={staffHint}
                checked={Boolean(rule?.notify_teacher)}
                disabled={disabled}
                onChange={(value) => onUpdate(event, { notify_teacher: value })}
              />
              <MobileSelectField
                label="Sent by"
                value={rule?.channel ?? "PUSH"}
                disabled={disabled}
                options={NOTIFICATION_CHANNEL_OPTIONS}
                onChange={(value) => onUpdate(event, { channel: value as NotificationChannel })}
              />
            </div>
          </DetailSection>
        );
      })}
      {!readOnly && <p className="px-1 text-xs text-muted-foreground">{PAGE.saved}</p>}
    </div>
  );
}

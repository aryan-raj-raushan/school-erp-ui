'use client';

import { CheckboxLabel, ConfirmDialog, Div, FormField, Input, P, ResponsiveSelect } from '@/components/ui';
import { CHANGE_PLAN_DIALOG, PLAN_PREVIEW, SEAT_CYCLE_OPTIONS } from '@/constants';
import { KEEP_CURRENT_PLAN, usePlanChange } from '@/hooks/usePlanChange';
import { catalogPriceLabel } from '@/lib/plan-format';
import { formatDate } from '@/lib/utils';
import type { PlanType, Subscription, SubscriptionPlan } from '@/types';
import { PlanPreviewDetails } from './PlanPreviewDetails';

interface ChangePlanDialogProps {
  subscription: Subscription;
  plans: SubscriptionPlan[];
  onClose: () => void;
  onChanged: () => void;
}

export function ChangePlanDialog({ subscription, plans, onClose, onChanged }: ChangePlanDialogProps) {
  const change = usePlanChange(subscription, plans, onChanged);
  const { preview } = change;
  const limitPlaceholder =
    change.planId === KEEP_CURRENT_PLAN ? CHANGE_PLAN_DIALOG.unlimited : CHANGE_PLAN_DIALOG.planLimit;

  const keepLabel = subscription.seat_pricing
    ? CHANGE_PLAN_DIALOG.keepSeatPlan(subscription.plan_name)
    : CHANGE_PLAN_DIALOG.keepPlan(subscription.plan_name);

  const planOptions = [
    ...(subscription.status === 'ACTIVE'
      ? [{ value: KEEP_CURRENT_PLAN, label: keepLabel }]
      : []),
    ...plans.map((plan) => ({ value: plan.id, label: `${plan.name} — ${catalogPriceLabel(plan)}` })),
  ];

  return (
    <ConfirmDialog
      title={preview ? `${CHANGE_PLAN_DIALOG.title} · ${PLAN_PREVIEW.direction[preview.direction]}` : CHANGE_PLAN_DIALOG.title}
      description={
        <Div type="col" gap="sm">
          <P color="muted">
            {CHANGE_PLAN_DIALOG.current(subscription.school_name ?? 'This school', subscription.plan_name)}
          </P>
          <FormField label={CHANGE_PLAN_DIALOG.plan}>
            <ResponsiveSelect
              customPlaceholder={CHANGE_PLAN_DIALOG.selectPlan}
              options={planOptions}
              value={change.planId}
              onChange={(e) => change.selectPlan(e.target.value)}
            />
          </FormField>
          <Div type="grid" cols={2} gap="sm">
            <FormField label={change.sellsSeats ? CHANGE_PLAN_DIALOG.seats : CHANGE_PLAN_DIALOG.maxStudents}>
              <Input
                type="number"
                min={1}
                placeholder={change.sellsSeats ? CHANGE_PLAN_DIALOG.seatsPlaceholder : limitPlaceholder}
                value={change.maxStudents}
                onChange={(e) => change.setMaxStudents(e.target.value)}
              />
            </FormField>
            {!change.sellsSeats && (
              <FormField label={CHANGE_PLAN_DIALOG.maxStaff}>
                <Input
                  type="number"
                  min={1}
                  placeholder={limitPlaceholder}
                  value={change.maxStaff}
                  onChange={(e) => change.setMaxStaff(e.target.value)}
                />
              </FormField>
            )}
            {change.offersYearly && (
              <FormField label={CHANGE_PLAN_DIALOG.billing}>
                <ResponsiveSelect
                  options={[...SEAT_CYCLE_OPTIONS]}
                  value={change.planType}
                  onChange={(e) => change.setPlanType(e.target.value as PlanType)}
                />
              </FormField>
            )}
          </Div>
          {change.isTrial && (
            <Div type="col" gap="xs">
              <Div type="row" align="center" gap="xs">
                <input
                  type="checkbox"
                  id="start-plan-now"
                  checked={change.startNow}
                  onChange={(e) => change.setStartNow(e.target.checked)}
                />
                <CheckboxLabel htmlFor="start-plan-now">{CHANGE_PLAN_DIALOG.startNow}</CheckboxLabel>
              </Div>
              <P color="muted" size="xs">
                {change.startNow
                  ? CHANGE_PLAN_DIALOG.startNowHint
                  : CHANGE_PLAN_DIALOG.afterTrialHint(formatDate(subscription.trial_end_date))}
              </P>
            </Div>
          )}
          {change.error && <P color="red">{change.error}</P>}
          {preview && <PlanPreviewDetails preview={preview} />}
        </Div>
      }
      confirmLabel={preview?.is_scheduled ? CHANGE_PLAN_DIALOG.schedule : CHANGE_PLAN_DIALOG.submit}
      cancelLabel={CHANGE_PLAN_DIALOG.dismiss}
      busy={change.isSubmitting}
      confirmDisabled={!preview || preview.blockers.length > 0}
      onClose={onClose}
      onConfirm={change.submit}
    />
  );
}

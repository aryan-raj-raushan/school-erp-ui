'use client';

import { useState } from 'react';
import { ConfirmDialog, Div, FormField, Input, P, ResponsiveSelect } from '@/components/ui';
import { CHANGE_PLAN_DIALOG, CYCLE_UNIT, RENEW_DIALOG, SEAT_CYCLE_OPTIONS } from '@/constants';
import { catalogPriceLabel, parseSeats } from '@/lib/plan-format';
import { formatDate } from '@/lib/utils';
import type { RenewPayload } from '@/services/subscriptions.service';
import type { PlanType, Subscription, SubscriptionPlan } from '@/types';

interface RenewSubscriptionDialogProps {
  subscription: Subscription;
  plans: SubscriptionPlan[];
  onClose: () => void;
  onRenew: (payload: RenewPayload) => Promise<boolean>;
}

export function RenewSubscriptionDialog({ subscription, plans, onClose, onRenew }: RenewSubscriptionDialogProps) {
  const [planId, setPlanId] = useState('');
  const [cycles, setCycles] = useState('1');
  const [seatInput, setSeatInput] = useState('');
  const [planType, setPlanType] = useState<PlanType>('MONTHLY');
  const [isRenewing, setIsRenewing] = useState(false);

  const isExpired = subscription.status === 'EXPIRED';
  const school = subscription.school_name ?? 'This school';
  const endDate = formatDate(subscription.end_date);
  const plan = plans.find((p) => p.id === planId);
  const seatPricing = plan?.seat_pricing;
  const seats = parseSeats(seatInput);
  const offersYearly = seatPricing?.yearly_discount_percent != null;
  const unit = CYCLE_UNIT[seatPricing ? planType : (plan?.billing_cycle ?? subscription.plan_type)];

  async function handleConfirm() {
    setIsRenewing(true);
    const renewed = await onRenew({
      ...(cycles && { cycles: Number(cycles) }),
      ...(planId && { plan_id: planId }),
      ...(seatPricing && seats && { max_students: seats, plan_type: planType }),
    });
    setIsRenewing(false);
    if (renewed) onClose();
  }

  return (
    <ConfirmDialog
      title={RENEW_DIALOG.title}
      description={
        <Div type="col" gap="sm">
          <P color="muted">
            {isExpired ? RENEW_DIALOG.expired(school, endDate) : RENEW_DIALOG.active(school, endDate)}
          </P>
          {isExpired && (
            <FormField label={RENEW_DIALOG.plan}>
              <ResponsiveSelect
                customPlaceholder={RENEW_DIALOG.samePlan(subscription.plan_name)}
                options={plans.map((p) => ({ value: p.id, label: `${p.name} — ${catalogPriceLabel(p)}` }))}
                value={planId}
                onChange={(e) => {
                  setPlanId(e.target.value);
                  setPlanType('MONTHLY');
                }}
              />
            </FormField>
          )}
          {seatPricing && (
            <Div type="grid" cols={2} gap="sm">
              <FormField label={RENEW_DIALOG.seats}>
                <Input
                  type="number"
                  min={1}
                  placeholder={CHANGE_PLAN_DIALOG.seatsPlaceholder}
                  value={seatInput}
                  onChange={(e) => setSeatInput(e.target.value)}
                />
              </FormField>
              {offersYearly && (
                <FormField label={RENEW_DIALOG.billing}>
                  <ResponsiveSelect
                    options={[...SEAT_CYCLE_OPTIONS]}
                    value={planType}
                    onChange={(e) => setPlanType(e.target.value as PlanType)}
                  />
                </FormField>
              )}
            </Div>
          )}
          <FormField label={RENEW_DIALOG.term}>
            <ResponsiveSelect
              customPlaceholder={RENEW_DIALOG.openEnded}
              options={RENEW_DIALOG.termCounts.map((count) => ({
                value: String(count),
                label: RENEW_DIALOG.termOption(count, unit),
              }))}
              value={cycles}
              onChange={(e) => setCycles(e.target.value)}
            />
          </FormField>
        </Div>
      }
      confirmLabel={RENEW_DIALOG.submit}
      cancelLabel={RENEW_DIALOG.dismiss}
      busy={isRenewing}
      confirmDisabled={!!seatPricing && !seats}
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
}

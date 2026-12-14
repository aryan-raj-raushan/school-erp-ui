'use client';

import { Badge, Button, ConfirmDialog, Div, FormField, H2, H3, Input, MiniStat, P } from '@/components/ui';
import { PlanPreviewDetails } from '@/components/platform/PlanPreviewDetails';
import { ADD_SEATS, MY_PLAN, SUBSCRIPTION_STATUS_BADGE } from '@/constants';
import { PERMISSIONS } from '@/constants/permissions.registry';
import { useMyPlan } from '@/hooks/useMyPlan';
import { usePermissions } from '@/hooks/usePermissions';
import {
  isNearlyFull, isSubscriptionLive, planPriceLabel, scheduledChangeLabel, seatWarning,
} from '@/lib/plan-format';
import { formatDate, formatMoney } from '@/lib/utils';
import type { SchoolPlanOption, SeatUsage, Subscription } from '@/types';
import { AddSeatsPanel } from './AddSeatsPanel';

function seatStat(seats: SeatUsage) {
  const { used, limit } = seats;
  if (limit === null) return { value: `${used} · ${MY_PLAN.unlimited}`, color: 'default' as const };
  const color = used >= limit ? 'red' : isNearlyFull(seats) ? 'yellow' : 'default';
  return { value: `${used} / ${limit}`, color } as const;
}

function termNote(subscription: Subscription): string | null {
  if (subscription.status === 'EXPIRED') return MY_PLAN.expired(formatDate(subscription.end_date));
  if (subscription.status === 'TRIAL') {
    return MY_PLAN.trialEnds(formatDate(subscription.trial_end_date ?? subscription.end_date));
  }
  return subscription.end_date ? MY_PLAN.ends(formatDate(subscription.end_date)) : null;
}

function planLimits({ terms }: SchoolPlanOption): string {
  const students = terms.max_students ?? MY_PLAN.unlimited;
  const staff = terms.max_staff ?? MY_PLAN.unlimited;
  return `${students} students · ${staff} staff`;
}

/** "Billed yearly · 10% off" on per-seat plans, which are offered both ways. */
function cycleNote({ terms }: SchoolPlanOption): string | null {
  if (!terms.seat_pricing) return null;
  if (terms.plan_type !== 'ANNUAL') return MY_PLAN.perCycle.MONTHLY;
  const { discount_percent: discount } = terms.seat_pricing;
  return discount > 0 ? `${MY_PLAN.perCycle.ANNUAL} · ${MY_PLAN.yearlySaving(discount)}` : MY_PLAN.perCycle.ANNUAL;
}

export function MyPlanCard({ onChanged }: { onChanged: () => void }) {
  const { can } = usePermissions();
  const myPlan = useMyPlan(onChanged);
  const { overview, plans, selected, setSelected } = myPlan;

  if (!overview) return null;

  const { subscription, usage, seat_options: seatOptions } = overview;
  const shown =
    subscription && (isSubscriptionLive(subscription) || subscription.status === 'EXPIRED') ? subscription : null;
  const note = shown && termNote(shown);
  const canChoose = can(PERMISSIONS.settings.update);
  const warning = shown && seatWarning(usage.students);
  const ownsSeats = shown?.status === 'ACTIVE' && !!shown.seat_pricing;
  const asksStudentCount = !ownsSeats && plans.some((plan) => plan.terms.seat_pricing);

  return (
    <Div type="col" gap="md" variant="card" padding="p-4">
      <Div type="row" justify="between" align="center" gap="sm" wrap>
        <Div type="col" gap="xs">
          <P size="xs">{MY_PLAN.title}</P>
          {shown ? (
            <Div type="row" align="center" gap="sm">
              <H2>{shown.plan_name}</H2>
              <Badge variant={SUBSCRIPTION_STATUS_BADGE[shown.status]}>{shown.status}</Badge>
            </Div>
          ) : (
            <P>{MY_PLAN.none}</P>
          )}
          {shown && <P>{planPriceLabel({ ...shown, cycle_amount: overview.cycle_amount })}</P>}
          {warning && <P color="red">{warning}</P>}
          {note && <P>{note}</P>}
          {shown && Number(shown.credit_balance) > 0 && (
            <P color="green">{MY_PLAN.credit(formatMoney(shown.credit_balance))}</P>
          )}
          {shown?.scheduled_change && <P>{scheduledChangeLabel(shown)}</P>}
          {shown?.scheduled_change?.blocked_reason && (
            <P color="red">{shown.scheduled_change.blocked_reason}</P>
          )}
        </Div>
        <Div type="row" gap="sm">
          <MiniStat label={MY_PLAN.students} {...seatStat(usage.students)} />
          <MiniStat label={MY_PLAN.staff} {...seatStat(usage.staff)} />
        </Div>
      </Div>

      {ownsSeats && canChoose && (
        <AddSeatsPanel
          options={seatOptions}
          currentSeats={shown.max_students ?? 0}
          customSeats={myPlan.customSeats}
          onCustomSeatsChange={myPlan.setCustomSeats}
          customOption={myPlan.customOption}
          customError={myPlan.customError}
          onSelect={setSelected}
        />
      )}

      {plans.length === 0 ? (
        <P>{MY_PLAN.noPlans}</P>
      ) : (
        <Div type="col" gap="sm">
          <H3 color="default">{MY_PLAN.available}</H3>
          {asksStudentCount && (
            <Div className="max-w-xs">
              <FormField label={MY_PLAN.studentCount} error={myPlan.priceError ?? undefined}>
                <Input
                  type="number"
                  min={1}
                  placeholder={String(plans.find((plan) => plan.terms.seat_pricing)?.terms.max_students ?? '')}
                  value={myPlan.priceFor}
                  onChange={(e) => myPlan.setPriceFor(e.target.value)}
                />
              </FormField>
            </Div>
          )}
          <Div type="grid" cols={3} gap="sm">
            {plans.map((plan) => (
              <Div key={`${plan.terms.plan_id}-${plan.terms.plan_type}`} type="col" gap="xs" variant="inset" selected={plan.is_current}>
                <H3 color="default">{plan.terms.plan_name}</H3>
                <P color="default" weight="semibold">
                  {planPriceLabel({ ...plan.terms, cycle_amount: plan.cycle_amount })}
                </P>
                {cycleNote(plan) && <P color="green">{cycleNote(plan)}</P>}
                <P>{planLimits(plan)}</P>
                {plan.description && <P size="xs">{plan.description}</P>}
                {plan.is_current ? (
                  <P color="green">{MY_PLAN.current}</P>
                ) : plan.blockers.length > 0 ? (
                  <P size="xs">{plan.blockers[0]}</P>
                ) : (
                  canChoose && (
                    <Button size="sm" onClick={() => setSelected(plan)}>
                      {plan.direction === 'UPGRADE' ? MY_PLAN.upgrade : MY_PLAN.choose}
                    </Button>
                  )
                )}
              </Div>
            ))}
          </Div>
        </Div>
      )}

      {selected && (
        <ConfirmDialog
          title={
            selected.seat_growth
              ? ADD_SEATS.confirmTitle(selected.terms.max_students!)
              : MY_PLAN.confirmTitle(selected.terms.plan_name)
          }
          description={<PlanPreviewDetails preview={selected} />}
          confirmLabel={
            selected.seat_growth
              ? ADD_SEATS.confirm
              : selected.direction === 'UPGRADE'
                ? MY_PLAN.upgrade
                : MY_PLAN.choose
          }
          busy={myPlan.isSubmitting}
          onClose={() => setSelected(null)}
          onConfirm={myPlan.confirmSelection}
        />
      )}
    </Div>
  );
}

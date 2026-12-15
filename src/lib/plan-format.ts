import { CHANGE_PLAN_DIALOG, CYCLE_UNIT, MY_PLAN, PLANS_PAGE } from '@/constants';
import { formatDate, formatMoney } from '@/lib/utils';
import type { BillingModel, PlanType, SeatUsage, Subscription, SubscriptionPlan } from '@/types';

interface PlanPrice {
  billing_model: BillingModel;
  plan_type: PlanType;
  amount?: number | string | null;
  price_per_student?: number | string | null;
  /** Only per-seat plans need it: their price depends on the seats bought. */
  cycle_amount?: number | null;
}

/** "₹12,000 / year" or "₹10 per student / month" */
export function planPriceLabel(plan: PlanPrice): string {
  const unit = CYCLE_UNIT[plan.plan_type];
  if (plan.billing_model === 'PER_STUDENT') return `${formatMoney(plan.price_per_student ?? 0)} per student / ${unit}`;
  const price = plan.billing_model === 'PER_SEAT' ? plan.cycle_amount : plan.amount;
  return `${formatMoney(price ?? 0)} / ${unit}`;
}

/** "₹12 per seat / month", or "₹8–₹12 per seat / month" when the rate drops with size. */
export function catalogPriceLabel(plan: SubscriptionPlan): string {
  if (plan.seat_pricing) {
    const prices = plan.seat_pricing.slabs.map(({ price }) => price);
    const lowest = formatMoney(Math.min(...prices));
    const highest = formatMoney(Math.max(...prices));
    return `${lowest === highest ? lowest : `${lowest}–${highest}`} per seat / month`;
  }
  return planPriceLabel({ ...plan, plan_type: plan.billing_cycle, amount: plan.flat_amount });
}

export function planLimitsLabel({ seat_pricing, max_students, max_staff }: SubscriptionPlan): string {
  return seat_pricing
    ? PLANS_PAGE.seatRange(seat_pricing.min_seats, seat_pricing.max_seats)
    : `${max_students ?? PLANS_PAGE.unlimited} / ${max_staff ?? PLANS_PAGE.unlimited}`;
}

/** "8 / 10"; without a limit just "8" */
export function seatUsageLabel(used: number | undefined, limit: number | null | undefined): string {
  return limit == null ? String(used ?? 0) : `${used ?? 0} / ${limit}`;
}

export function scheduledChangeLabel({ plan_name, scheduled_change }: Subscription): string | null {
  if (!scheduled_change) return null;
  const date = formatDate(scheduled_change.effective_at);
  return scheduled_change.terms.plan_name === plan_name
    ? CHANGE_PLAN_DIALOG.scheduledLimits(date)
    : CHANGE_PLAN_DIALOG.scheduled(scheduled_change.terms.plan_name, date);
}

const NEARLY_FULL = 0.8;

export function isNearlyFull({ used, limit }: SeatUsage): boolean {
  return limit !== null && used >= limit * NEARLY_FULL;
}

/** Says how many student seats are left once most of them are used. */
export function seatWarning(students: SeatUsage): string | null {
  if (!isNearlyFull(students)) return null;
  return students.remaining ? MY_PLAN.seatsLeft(students.remaining) : MY_PLAN.seatsFull;
}

/** A whole number of seats typed by the user, or null while it isn't one. */
export function parseSeats(value: string): number | null {
  const seats = Number(value);
  return value.trim() !== '' && Number.isInteger(seats) && seats >= 1 ? seats : null;
}

export function isSubscriptionLive({ status }: Pick<Subscription, 'status'>): boolean {
  return status === 'ACTIVE' || status === 'TRIAL';
}

export function canExtendTrial({ status, is_trial, trial_end_date, end_date }: Subscription): boolean {
  if (status === 'TRIAL') return true;
  const movedToPaidTerm = !!trial_end_date && !!end_date && new Date(end_date) > new Date(trial_end_date);
  return status === 'EXPIRED' && is_trial && !movedToPaidTerm;
}

/** On a free trial with a plan that takes over when it ends. */
export function hasPlanAfterTrial({ status, scheduled_change }: Subscription): boolean {
  return status === 'TRIAL' && !!scheduled_change;
}

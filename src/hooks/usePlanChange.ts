'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { SubscriptionsService, type ChangePlanPayload } from '@/services/subscriptions.service';
import { useLivePreview } from '@/hooks/useLivePreview';
import { parseSeats } from '@/lib/plan-format';
import type { PlanType, Subscription, SubscriptionPlan } from '@/types';

/** Form value for keeping the current plan and editing only its limits. */
export const KEEP_CURRENT_PLAN = 'current';

function parseLimit(value: string): number | null | undefined {
  return value.trim() === '' ? null : (parseSeats(value) ?? undefined);
}

export function usePlanChange(subscription: Subscription, plans: SubscriptionPlan[], onChanged: () => void) {
  const [planId, setPlanId] = useState('');
  const [planType, setPlanType] = useState<PlanType>('MONTHLY');
  const [maxStudents, setMaxStudents] = useState('');
  const [maxStaff, setMaxStaff] = useState('');
  const [startNow, setStartNow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const keepsPlan = planId === KEEP_CURRENT_PLAN;
  const seatPricing = plans.find((plan) => plan.id === planId)?.seat_pricing;
  const sellsSeats = keepsPlan ? !!subscription.seat_pricing : !!seatPricing;
  const offersYearly = seatPricing?.yearly_discount_percent != null;

  function buildTerms(): ChangePlanPayload | null {
    if (!planId) return null;
    if (sellsSeats) {
      const max_students = parseSeats(maxStudents);
      if (!max_students) return null;
      return keepsPlan ? { max_students } : { plan_id: planId, plan_type: planType, max_students };
    }
    const max_students = parseLimit(maxStudents);
    const max_staff = parseLimit(maxStaff);
    if (max_students === undefined || max_staff === undefined) return null;
    if (keepsPlan) return { max_students, max_staff };
    return {
      plan_id: planId,
      ...(max_students !== null && { max_students }),
      ...(max_staff !== null && { max_staff }),
    };
  }

  const isTrial = subscription.status === 'TRIAL';
  const terms = buildTerms();
  const payload = terms && isTrial ? { ...terms, start_now: startNow } : terms;
  const loadPreview = useCallback(
    (request: ChangePlanPayload) => SubscriptionsService.previewPlanChange(subscription.id, request),
    [subscription.id],
  );
  const { preview, error } = useLivePreview(payload, loadPreview);

  function selectPlan(id: string) {
    const keeps = id === KEEP_CURRENT_PLAN;
    setPlanId(id);
    setPlanType('MONTHLY');
    setMaxStudents(keeps ? String(subscription.max_students ?? '') : '');
    setMaxStaff(keeps ? String(subscription.max_staff ?? '') : '');
  }

  async function submit() {
    if (!payload) return;
    setIsSubmitting(true);
    try {
      toast.success(await SubscriptionsService.changePlan(subscription.id, payload));
      onChanged();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to change the plan');
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    planId, selectPlan, sellsSeats, offersYearly,
    planType, setPlanType,
    maxStudents, setMaxStudents,
    maxStaff, setMaxStaff,
    isTrial, startNow, setStartNow,
    preview, error, isSubmitting, submit,
  };
}

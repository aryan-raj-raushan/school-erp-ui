'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  SubscriptionsService,
  type CreateSubscriptionPayload,
  type RenewPayload,
  type SubscriptionFilters,
} from '@/services/subscriptions.service';
import { SubscriptionPlansService } from '@/services/subscription-plans.service';
import {
  createSubscriptionSchema,
  type CreateSubscriptionFormValues,
} from '@/lib/validations/subscriptions.validation';
import type { Subscription, PaginationMeta, SubscriptionPlan } from '@/types';
import { SUBSCRIPTIONS_PAGE } from '@/constants';
import { emailToast } from '@/lib/email-toast';
import { confirmCreate } from '@/components/ui/confirm-dialog';
import { formatDate } from '@/lib/utils';
import { usePlatformAccess } from '@/hooks/usePlatformAccess';

export type { CreateSubscriptionFormValues as SubscriptionFormValues };

export function useSubscriptions(schoolId?: string) {
  const { canManageSubscriptions } = usePlatformAccess();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [filters, setFilters] = useState<SubscriptionFilters>({ page: 1, school_id: schoolId, latest_only: true });

  const form = useForm<CreateSubscriptionFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createSubscriptionSchema) as any,
    defaultValues: {
      school_id: schoolId ?? '',
      currency: 'INR',
      is_trial: false,
      auto_renew: false,
      restriction_mode: 'NONE',
      restricted_resources: [],
      payment_methods_allowed: [],
    },
  });

  const fetchSubscriptions = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await SubscriptionsService.list(filters);
      setSubscriptions(result.items);
      setPagination(result.pagination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load subscriptions');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  function updateFilters(next: Partial<SubscriptionFilters>) {
    setFilters((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }

  const fetchPlans = useCallback(async () => {
    try {
      const result = await SubscriptionPlansService.list({ is_active: true, limit: 100 });
      setPlans(result.items);
    } catch {
      // Plan catalog is optional for assignment (custom plans remain available)
    }
  }, []);

  const selectedPlanId = form.watch('plan_id');
  const seatPricing = plans.find((plan) => plan.id === selectedPlanId)?.seat_pricing ?? null;

  useEffect(() => {
    if (seatPricing) form.setValue('plan_type', 'MONTHLY');
  }, [seatPricing, form]);

  async function createSubscription(values: CreateSubscriptionFormValues) {
    if (seatPricing && !values.max_students) {
      form.setError('max_students', { message: SUBSCRIPTIONS_PAGE.form.seatsRequired });
      return;
    }
    const payload: CreateSubscriptionPayload = {
      school_id: values.school_id,
      ...(values.plan_id && { plan_id: values.plan_id }),
      ...(!values.plan_id && values.plan_name && { plan_name: values.plan_name }),
      ...(!values.plan_id && values.plan_type && { plan_type: values.plan_type }),
      ...(!values.plan_id && values.billing_model && { billing_model: values.billing_model }),
      ...(!values.plan_id && values.amount != null && { amount: values.amount }),
      ...(!values.plan_id && values.price_per_student != null && { price_per_student: values.price_per_student }),
      currency: values.currency,
      ...(values.max_students && { max_students: values.max_students }),
      ...(seatPricing && { plan_type: values.plan_type === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY' }),
      ...(!seatPricing && values.max_staff && { max_staff: values.max_staff }),
      ...(values.start_date && { start_date: values.start_date }),
      ...(values.end_date && { end_date: values.end_date }),
      is_trial: values.is_trial,
      ...(values.is_trial && values.trial_end_date && { trial_end_date: values.trial_end_date }),
      auto_renew: values.auto_renew,
      ...(values.grace_period_days != null && { grace_period_days: values.grace_period_days }),
      restriction_mode: values.restriction_mode,
      restricted_resources: values.restricted_resources,
      payment_methods_allowed: values.payment_methods_allowed,
    };
    try {
      if (!(await confirmCreate('this subscription'))) return;
      toast.success(await SubscriptionsService.create(payload));
      await fetchSubscriptions();
      setShowModal(false);
      form.reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create subscription');
    }
  }

  async function cancelSubscription(id: string, reason?: string) {
    try {
      await SubscriptionsService.cancel(id, reason);
      toast.success('Subscription cancelled');
      await fetchSubscriptions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel');
    }
  }

  async function extendSubscription(id: string, days: number) {
    try {
      await SubscriptionsService.extend(id, days);
      toast.success(`Subscription extended by ${days} day${days === 1 ? '' : 's'}`);
      await fetchSubscriptions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to extend subscription');
    }
  }

  async function renewSubscription(id: string, payload: RenewPayload): Promise<boolean> {
    try {
      const sub = await SubscriptionsService.renew(id, payload);
      toast.success(sub.end_date ? `Renewed until ${formatDate(sub.end_date)}` : 'Renewed until cancelled');
      await fetchSubscriptions();
      return true;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to renew subscription');
      return false;
    }
  }

  async function cancelScheduledChange(id: string) {
    try {
      await SubscriptionsService.cancelScheduledChange(id);
      toast.success('Scheduled plan change cancelled');
      await fetchSubscriptions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel the scheduled change');
    }
  }

  async function startScheduledNow(id: string) {
    try {
      toast.success(await SubscriptionsService.startScheduledNow(id));
      await fetchSubscriptions();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to start the plan');
    }
  }

  async function sendReminder(id: string) {
    const progress = emailToast(SUBSCRIPTIONS_PAGE.remindSending);
    try {
      progress.success(await SubscriptionsService.remind(id));
    } catch (err: unknown) {
      progress.error(err instanceof Error ? err.message : 'Failed to send the reminder');
    }
  }

  function toggleArrayValue(field: 'restricted_resources' | 'payment_methods_allowed', value: string) {
    const current = form.getValues(field) ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    form.setValue(field, next, { shouldDirty: true });
  }

  useEffect(() => { fetchSubscriptions(); }, [fetchSubscriptions]);
  useEffect(() => { if (canManageSubscriptions) fetchPlans(); }, [canManageSubscriptions, fetchPlans]);

  return {
    subscriptions, pagination, isLoading,
    filters, updateFilters,
    canManageSubscriptions,
    plans, seatPricing,
    showModal,
    openModal: () => setShowModal(true),
    closeModal: () => { setShowModal(false); form.reset(); },
    form,
    handleSubmit: form.handleSubmit(createSubscription),
    isSubmitting: form.formState.isSubmitting,
    cancelSubscription,
    extendSubscription,
    renewSubscription,
    cancelScheduledChange,
    startScheduledNow,
    sendReminder,
    toggleArrayValue,
    refetch: fetchSubscriptions,
  };
}

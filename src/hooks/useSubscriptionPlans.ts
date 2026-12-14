'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  SubscriptionPlansService,
  type SubscriptionPlanFilters,
  type CreateSubscriptionPlanPayload,
} from '@/services/subscription-plans.service';
import {
  createSubscriptionPlanSchema,
  type CreateSubscriptionPlanFormValues,
} from '@/lib/validations/subscription-plans.validation';
import type { PaginationMeta, PlanSeatPricing, SubscriptionPlan } from '@/types';
import { confirmCreate } from '@/components/ui/confirm-dialog';

const EMPTY_PLAN: Partial<CreateSubscriptionPlanFormValues> = {
  name: '',
  description: '',
  billing_model: 'FLAT',
  billing_cycle: 'MONTHLY',
  seat_slabs: [{ up_to: undefined, price: undefined }],
  min_seats: 10,
  max_seats: 1000,
  offers_yearly: false,
  is_public: false,
  is_active: true,
};

function toFormValues(plan: SubscriptionPlan): Partial<CreateSubscriptionPlanFormValues> {
  const yearlyDiscount = plan.seat_pricing?.yearly_discount_percent ?? undefined;
  return {
    ...EMPTY_PLAN,
    ...(plan.seat_pricing && {
      seat_slabs: plan.seat_pricing.slabs.map(({ up_to, price }) => ({ up_to: up_to ?? undefined, price })),
      min_seats: plan.seat_pricing.min_seats,
      max_seats: plan.seat_pricing.max_seats,
      offers_yearly: yearlyDiscount !== undefined,
      yearly_discount_percent: yearlyDiscount,
    }),
    name: plan.name,
    description: plan.description ?? '',
    billing_model: plan.billing_model,
    billing_cycle: plan.billing_cycle,
    flat_amount: plan.flat_amount == null ? undefined : Number(plan.flat_amount),
    price_per_student: plan.price_per_student == null ? undefined : Number(plan.price_per_student),
    max_students: plan.max_students ?? undefined,
    max_staff: plan.max_staff ?? undefined,
    is_public: plan.is_public,
    is_active: plan.is_active,
  };
}

function toSeatPricing(values: CreateSubscriptionPlanFormValues): PlanSeatPricing {
  const last = values.seat_slabs.length - 1;
  return {
    slabs: values.seat_slabs.map(({ up_to, price }, index) => ({
      up_to: index === last ? null : up_to!,
      price: price!,
    })),
    min_seats: values.min_seats!,
    max_seats: values.max_seats!,
    yearly_discount_percent: values.offers_yearly ? values.yearly_discount_percent! : null,
  };
}

function toPricing(values: CreateSubscriptionPlanFormValues): Partial<CreateSubscriptionPlanPayload> {
  switch (values.billing_model) {
    case 'PER_SEAT':
      return { seat_pricing: toSeatPricing(values), max_students: null, max_staff: null };
    case 'PER_STUDENT':
      return { price_per_student: values.price_per_student };
    default:
      return { flat_amount: values.flat_amount };
  }
}

export function useSubscriptionPlans(initialFilters: SubscriptionPlanFilters = {}) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<SubscriptionPlanFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

  const form = useForm<CreateSubscriptionPlanFormValues>({
    mode: 'onTouched',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createSubscriptionPlanSchema) as any,
    defaultValues: EMPTY_PLAN,
  });

  const fetchPlans = useCallback(async (overrideFilters?: SubscriptionPlanFilters) => {
    setIsLoading(true);
    try {
      const result = await SubscriptionPlansService.list(overrideFilters ?? filters);
      setPlans(result.items);
      setPagination(result.pagination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load plans');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  async function savePlan(values: CreateSubscriptionPlanFormValues) {
    const payload: CreateSubscriptionPlanPayload = {
      name: values.name,
      description: values.description || null,
      billing_model: values.billing_model,
      billing_cycle: values.billing_cycle,
      max_students: values.max_students ?? null,
      max_staff: values.max_staff ?? null,
      is_public: values.is_public,
      is_active: values.is_active,
      ...toPricing(values),
    };
    try {
      if (editingPlan) {
        const plan = await SubscriptionPlansService.update(editingPlan.id, payload);
        toast.success(`${plan.name} saved`);
      } else {
        if (!(await confirmCreate(`plan "${values.name}"`))) return;
        const plan = await SubscriptionPlansService.create(payload);
        toast.success(`${plan.name} created`);
      }
      closeForm();
      await fetchPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save plan');
    }
  }

  async function toggleActive(plan: SubscriptionPlan) {
    try {
      await SubscriptionPlansService.update(plan.id, { is_active: !plan.is_active });
      await fetchPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update plan');
    }
  }

  async function deletePlan(plan: SubscriptionPlan) {
    try {
      await SubscriptionPlansService.remove(plan.id);
      toast.success(`${plan.name} deleted`);
      await fetchPlans();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete plan');
    }
  }

  function openCreateForm() {
    setEditingPlan(null);
    form.reset(EMPTY_PLAN);
    setShowForm(true);
  }

  function openEditForm(plan: SubscriptionPlan) {
    setEditingPlan(plan);
    form.reset(toFormValues(plan));
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingPlan(null);
  }

  function updateFilters(next: Partial<SubscriptionPlanFilters>) {
    setFilters((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  return {
    plans, pagination, filters, isLoading,
    showForm, editingPlan, openCreateForm, openEditForm, closeForm,
    form,
    handleSubmit: form.handleSubmit(savePlan),
    isSubmitting: form.formState.isSubmitting,
    toggleActive,
    deletePlan,
    updateFilters,
  };
}

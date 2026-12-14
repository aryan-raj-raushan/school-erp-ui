'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SubscriptionsService } from '@/services/subscriptions.service';
import { useLivePreview } from '@/hooks/useLivePreview';
import { parseSeats } from '@/lib/plan-format';
import type { PlanChangePreview, SchoolPlanOverview } from '@/types';

const loadPrices = (seats: number) => SubscriptionsService.getMyPlans(seats);
const loadSeatPrice = (seats: number) => SubscriptionsService.previewMySeats(seats);

export function useMyPlan(onChanged: () => void) {
  const [overview, setOverview] = useState<SchoolPlanOverview | null>(null);
  const [priceFor, setPriceFor] = useState('');
  const [customSeats, setCustomSeats] = useState('');
  const [selected, setSelected] = useState<PlanChangePreview | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchOverview = useCallback(
    () =>
      SubscriptionsService.getMyPlans()
        .then(setOverview)
        .catch((err: unknown) => {
          toast.error(err instanceof Error ? err.message : 'Failed to load your plan');
        }),
    [],
  );

  useEffect(() => { fetchOverview(); }, [fetchOverview]);

  const currentSeats = overview?.subscription?.max_students ?? 0;
  const wantedSeats = parseSeats(customSeats);
  const priced = useLivePreview(parseSeats(priceFor), loadPrices);
  const custom = useLivePreview(wantedSeats && wantedSeats > currentSeats ? wantedSeats : null, loadSeatPrice);

  async function confirmSelection() {
    if (!selected) return;
    const { plan_id, plan_type, max_students, seat_pricing } = selected.terms;
    const seats = max_students ?? undefined;
    setIsSubmitting(true);
    try {
      const message =
        selected.seat_growth && seats
          ? await SubscriptionsService.addMySeats(seats)
          : await SubscriptionsService.selectMyPlan({
              plan_id: plan_id!,
              ...(seat_pricing && { plan_type, seats }),
            });
      toast.success(message);
      setSelected(null);
      setPriceFor('');
      setCustomSeats('');
      await fetchOverview();
      onChanged();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to change your plan');
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    overview,
    plans: priced.preview?.plans ?? overview?.plans ?? [],
    priceFor, setPriceFor, priceError: priced.error,
    customSeats, setCustomSeats,
    customOption: custom.preview, customError: custom.error,
    selected, setSelected, isSubmitting, confirmSelection,
  };
}

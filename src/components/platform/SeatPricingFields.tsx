'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';
import { Button, CheckboxLabel, Div, FormField, Input, P } from '@/components/ui';
import { CREATE_PLAN_FORM } from '@/constants';
import type { CreateSubscriptionPlanFormValues } from '@/lib/validations/subscription-plans.validation';

const COPY = CREATE_PLAN_FORM.seats;

/** Rates, seat range and yearly offer of a per-seat plan. */
export function SeatPricingFields({ form }: { form: UseFormReturn<CreateSubscriptionPlanFormValues> }) {
  const { register, watch, setValue, control, formState: { errors } } = form;
  const { fields, insert, remove } = useFieldArray({ control, name: 'seat_slabs' });
  const slabs = watch('seat_slabs') ?? [];
  const offersYearly = watch('offers_yearly');
  const lastIndex = fields.length - 1;

  function lastSlabLabel() {
    return lastIndex === 0 ? COPY.all : COPY.above(String(slabs[lastIndex - 1]?.up_to ?? ''));
  }

  return (
    <Div type="col" gap="sm">
      <Div type="col">
        <P color="default" weight="medium">{COPY.rates}</P>
        <P size="xs">{COPY.rateHint}</P>
      </Div>
      {fields.map((field, index) => (
        <Div key={field.id} type="row" gap="sm" align="end">
          {index === lastIndex ? (
            <Div className="flex-1 pb-3"><P color="default">{lastSlabLabel()}</P></Div>
          ) : (
            <Div className="flex-1">
              <FormField label={COPY.upTo} error={errors.seat_slabs?.[index]?.up_to?.message}>
                <Input type="number" min={1} {...register(`seat_slabs.${index}.up_to`)} />
              </FormField>
            </Div>
          )}
          <Div className="flex-1">
            <FormField label={COPY.price} error={errors.seat_slabs?.[index]?.price?.message}>
              <Input type="number" step="any" min={0} {...register(`seat_slabs.${index}.price`)} />
            </FormField>
          </Div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={COPY.removeRate}
            disabled={index === lastIndex}
            onClick={() => remove(index)}
          >
            <Trash2 size={14} />
          </Button>
        </Div>
      ))}
      <Div type="row">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => insert(lastIndex, { up_to: undefined, price: undefined })}
        >
          <Plus size={14} /> {COPY.addRate}
        </Button>
      </Div>
      <Div type="grid" cols={2} gap="md">
        <FormField label={COPY.minSeats} error={errors.min_seats?.message}>
          <Input type="number" min={1} {...register('min_seats')} />
        </FormField>
        <FormField label={COPY.maxSeats} error={errors.max_seats?.message}>
          <Input type="number" min={1} {...register('max_seats')} />
        </FormField>
      </Div>
      <Div type="row" align="center" gap="xs">
        <input
          type="checkbox"
          id="offers-yearly"
          checked={!!offersYearly}
          onChange={(e) => setValue('offers_yearly', e.target.checked, { shouldDirty: true })}
        />
        <CheckboxLabel htmlFor="offers-yearly">{COPY.yearly}</CheckboxLabel>
      </Div>
      {offersYearly && (
        <FormField label={COPY.yearlyDiscount} error={errors.yearly_discount_percent?.message}>
          <Input type="number" step="any" min={0} max={90} {...register('yearly_discount_percent')} />
        </FormField>
      )}
    </Div>
  );
}

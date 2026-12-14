'use client';

import { Button, Div, FormField, H3, Input, P } from '@/components/ui';
import { ADD_SEATS } from '@/constants';
import { planPriceLabel } from '@/lib/plan-format';
import { formatMoney } from '@/lib/utils';
import type { PlanChangePreview } from '@/types';

interface AddSeatsPanelProps {
  options: PlanChangePreview[];
  currentSeats: number;
  customSeats: string;
  onCustomSeatsChange: (value: string) => void;
  customOption: PlanChangePreview | null;
  customError: string | null;
  onSelect: (option: PlanChangePreview) => void;
}

export function AddSeatsPanel({
  options, currentSeats, customSeats, onCustomSeatsChange, customOption, customError, onSelect,
}: AddSeatsPanelProps) {
  const blocker = customOption?.blockers[0] ?? customError;
  const growth = customOption?.seat_growth;

  return (
    <Div type="col" gap="sm">
      <H3 color="default">{ADD_SEATS.title}</H3>
      <P size="xs">{ADD_SEATS.description}</P>
      <Div type="grid" cols={3} gap="sm">
        {options.map((option) => (
          <Div key={option.terms.max_students} type="col" gap="xs" variant="inset">
            <P color="default" weight="semibold">{ADD_SEATS.option(option.terms.max_students!)}</P>
            <P>{planPriceLabel({ ...option.terms, cycle_amount: option.cycle_amount })}</P>
            {option.blockers.length > 0 ? (
              <P size="xs" color="red">{option.blockers[0]}</P>
            ) : (
              <>
                <P size="xs">{ADD_SEATS.extra(formatMoney(option.seat_growth!.extra_amount))}</P>
                <Button size="sm" onClick={() => onSelect(option)}>{ADD_SEATS.confirm}</Button>
              </>
            )}
          </Div>
        ))}
      </Div>
      <Div type="row" align="end" gap="sm" wrap>
        <FormField label={ADD_SEATS.custom}>
          <Input
            type="number"
            min={currentSeats + 1}
            placeholder={ADD_SEATS.customPlaceholder(currentSeats)}
            value={customSeats}
            onChange={(e) => onCustomSeatsChange(e.target.value)}
          />
        </FormField>
        <Button
          variant="outline"
          disabled={!customOption || customOption.blockers.length > 0}
          onClick={() => customOption && onSelect(customOption)}
        >
          {ADD_SEATS.confirm}
        </Button>
      </Div>
      {blocker ? (
        <P color="red">{blocker}</P>
      ) : (
        customOption && growth && (
          <P color="default" weight="medium">
            {planPriceLabel({ ...customOption.terms, cycle_amount: customOption.cycle_amount })}
            {' · '}
            {ADD_SEATS.extra(formatMoney(growth.extra_amount))}
          </P>
        )
      )}
    </Div>
  );
}

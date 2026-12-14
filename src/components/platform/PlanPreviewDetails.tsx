import { Div, InfoRow, P } from '@/components/ui';
import { PLAN_PREVIEW } from '@/constants';
import { planPriceLabel } from '@/lib/plan-format';
import { formatDate, formatMoney } from '@/lib/utils';
import type { PlanChangePreview } from '@/types';

/** What a plan change costs and when it takes effect. */
export function PlanPreviewDetails({ preview }: { preview: PlanChangePreview }) {
  const startsLater = preview.direction === 'DOWNGRADE';
  const { terms, usage, seat_growth: growth } = preview;
  const price = planPriceLabel({ ...terms, cycle_amount: preview.cycle_amount });

  return (
    <Div type="col" gap="sm">
      <Div type="col" gap="xs" variant="inset">
        <InfoRow
          label={PLAN_PREVIEW.starts}
          value={startsLater ? formatDate(preview.effective_at) : PLAN_PREVIEW.now}
        />
        {terms.seat_pricing && (
          <InfoRow
            label={PLAN_PREVIEW.seats}
            value={growth ? `${usage.students.limit} → ${terms.max_students}` : String(terms.max_students)}
          />
        )}
        {growth ? (
          <>
            <InfoRow label={PLAN_PREVIEW.extra} value={formatMoney(growth.extra_amount)} />
            <InfoRow
              label={PLAN_PREVIEW.nextBill}
              value={PLAN_PREVIEW.amountOn(formatMoney(growth.bill_amount), formatDate(growth.bill_date))}
            />
            <InfoRow label={PLAN_PREVIEW.afterThat} value={price} />
          </>
        ) : (
          <InfoRow label={PLAN_PREVIEW.price} value={price} />
        )}
        {preview.closing_amount > 0 && (
          <InfoRow label={PLAN_PREVIEW.closing} value={formatMoney(preview.closing_amount)} />
        )}
        {preview.credit_amount > 0 && (
          <InfoRow label={PLAN_PREVIEW.credit} value={formatMoney(preview.credit_amount)} />
        )}
        {!growth && (
          <InfoRow
            label={PLAN_PREVIEW.firstBill}
            value={PLAN_PREVIEW.amountOn(formatMoney(preview.cycle_amount), formatDate(preview.first_billing_date))}
          />
        )}
        {preview.end_date && <InfoRow label={PLAN_PREVIEW.endDate} value={formatDate(preview.end_date)} />}
      </Div>
      {preview.blockers.map((blocker) => (
        <P key={blocker} color="red">{blocker}</P>
      ))}
    </Div>
  );
}

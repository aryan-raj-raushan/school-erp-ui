'use client';

import { useEffect, useState } from 'react';
import {
  Badge, Div, P, ResponsiveModalContainer, Spinner,
  Table, TableBody, TableCell, TableHead, TableHeadRow, TableHeaderCell, TableRow,
} from '@/components/ui';
import {
  INVOICE_STATUS_BADGE, PAYMENT_METHOD_OPTIONS, RESTRICTION_MODE_OPTIONS,
  SUBSCRIPTION_DETAILS, SUBSCRIPTION_STATUS_BADGE,
} from '@/constants';
import { usePlatformAccess } from '@/hooks/usePlatformAccess';
import { planPriceLabel, scheduledChangeLabel } from '@/lib/plan-format';
import { formatDate, formatMoney } from '@/lib/utils';
import { InvoicesService } from '@/services/invoices.service';
import { SubscriptionsService } from '@/services/subscriptions.service';
import type { Invoice, Subscription } from '@/types';

interface SubscriptionDetailsProps {
  subscription: Subscription;
  onClose: () => void;
}

const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

function SeatBar({ label, used, limit }: { label: string; used: number; limit: number | null | undefined }) {
  const share = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const isFull = !!limit && used >= limit;
  return (
    <Div type="col" gap="xs">
      <Div type="row" className="justify-between">
        <P>{label}</P>
        <P>{limit == null ? `${used} · ${SUBSCRIPTION_DETAILS.unlimited}` : `${used} / ${limit}`}</P>
      </Div>
      {limit != null && (
        <>
          <Div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <Div
              className={isFull ? 'h-full bg-red-500' : share >= 80 ? 'h-full bg-amber-500' : 'h-full bg-emerald-500'}
              style={{ width: `${share}%` }}
            />
          </Div>
          <P size="xs" color={isFull ? 'red' : 'muted'}>
            {isFull ? SUBSCRIPTION_DETAILS.full : SUBSCRIPTION_DETAILS.seatsLeft(limit - used)}
          </P>
        </>
      )}
    </Div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Div type="col">
      <P size="xs" color="muted">{label}</P>
      <P>{value}</P>
    </Div>
  );
}

export function SubscriptionDetails({ subscription: sub, onClose }: SubscriptionDetailsProps) {
  const access = usePlatformAccess();
  const [history, setHistory] = useState<Subscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      SubscriptionsService.list({ school_id: sub.school_id, limit: 50 }),
      access.canViewBilling
        ? InvoicesService.list({ school_id: sub.school_id, limit: 10 })
        : Promise.resolve({ items: [] as Invoice[] }),
    ])
      .then(([subs, bills]) => {
        if (!active) return;
        setHistory(subs.items);
        setInvoices(bills.items);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sub.school_id, access.canViewBilling]);

  const scheduled = scheduledChangeLabel(sub);

  return (
    <ResponsiveModalContainer isOpen onClose={onClose} title={sub.school_name ?? sub.plan_name}>
      <Div type="col" gap="lg" className="px-4 py-4">
        <Div type="col" gap="xs">
          <Div type="row" gap="sm" wrap className="items-center">
            <P className="text-lg font-semibold">{sub.plan_name}</P>
            <Badge variant={SUBSCRIPTION_STATUS_BADGE[sub.status]}>{sub.status}</Badge>
            {sub.auto_renew && <Badge variant="default">{SUBSCRIPTION_DETAILS.autoRenew}</Badge>}
          </Div>
          <P color="muted">{planPriceLabel(sub)}</P>
          {scheduled && (
            <P size="xs" color={sub.scheduled_change?.blocked_reason ? 'red' : 'muted'}>
              {sub.scheduled_change?.blocked_reason ?? scheduled}
            </P>
          )}
        </Div>

        <Div type="col" gap="sm">
          <P color="muted">{SUBSCRIPTION_DETAILS.sections.seats}</P>
          <SeatBar label={SUBSCRIPTION_DETAILS.students} used={sub.active_students ?? 0} limit={sub.max_students} />
          <SeatBar label={SUBSCRIPTION_DETAILS.staff} used={sub.active_staff ?? 0} limit={sub.max_staff} />
        </Div>

        <Div type="col" gap="sm">
          <P color="muted">{SUBSCRIPTION_DETAILS.sections.billing}</P>
          <Div type="grid" cols={2} gap="md">
            <Field label={SUBSCRIPTION_DETAILS.cycleAmount} value={formatMoney(sub.cycle_amount ?? 0)} />
            <Field label={SUBSCRIPTION_DETAILS.nextBill} value={formatDate(sub.next_billing_date)} />
            <Field label={SUBSCRIPTION_DETAILS.started} value={formatDate(sub.start_date)} />
            {sub.is_trial && <Field label={SUBSCRIPTION_DETAILS.trialEnds} value={formatDate(sub.trial_end_date)} />}
            <Field
              label={SUBSCRIPTION_DETAILS.ends}
              value={sub.end_date ? formatDate(sub.end_date) : SUBSCRIPTION_DETAILS.noEnd}
            />
            <Field label={SUBSCRIPTION_DETAILS.credit} value={formatMoney(sub.credit_balance)} />
            <Field label={SUBSCRIPTION_DETAILS.grace} value={SUBSCRIPTION_DETAILS.graceDays(sub.grace_period_days)} />
            <Field
              label={SUBSCRIPTION_DETAILS.onNonPayment}
              value={labelOf(RESTRICTION_MODE_OPTIONS, sub.restriction_mode)}
            />
          </Div>
          <Field
            label={SUBSCRIPTION_DETAILS.paymentMethods}
            value={sub.payment_methods_allowed.map((m) => labelOf(PAYMENT_METHOD_OPTIONS, m)).join(', ') || '—'}
          />
        </Div>

        {isLoading ? (
          <Spinner />
        ) : (
          <>
            {access.canViewBilling && (
              <Div type="col" gap="sm">
                <P color="muted">{SUBSCRIPTION_DETAILS.sections.invoices}</P>
                {invoices.length === 0 ? (
                  <P size="xs" color="muted">{SUBSCRIPTION_DETAILS.noInvoices}</P>
                ) : (
                  <Table>
                    <TableHead>
                      <TableHeadRow>
                        <TableHeaderCell>{SUBSCRIPTION_DETAILS.invoiceTable.number}</TableHeaderCell>
                        <TableHeaderCell>{SUBSCRIPTION_DETAILS.invoiceTable.period}</TableHeaderCell>
                        <TableHeaderCell>{SUBSCRIPTION_DETAILS.invoiceTable.total}</TableHeaderCell>
                        <TableHeaderCell>{SUBSCRIPTION_DETAILS.invoiceTable.paid}</TableHeaderCell>
                        <TableHeaderCell>{SUBSCRIPTION_DETAILS.invoiceTable.status}</TableHeaderCell>
                      </TableHeadRow>
                    </TableHead>
                    <TableBody>
                      {invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell primary>{invoice.invoice_number}</TableCell>
                          <TableCell>
                            {invoice.billing_period_start
                              ? `${formatDate(invoice.billing_period_start)} – ${formatDate(invoice.billing_period_end)}`
                              : '—'}
                          </TableCell>
                          <TableCell>{formatMoney(invoice.total_amount)}</TableCell>
                          <TableCell>{formatMoney(invoice.amount_paid)}</TableCell>
                          <TableCell>
                            <Badge variant={INVOICE_STATUS_BADGE[invoice.status]}>{invoice.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Div>
            )}

            <Div type="col" gap="sm">
              <P color="muted">{SUBSCRIPTION_DETAILS.sections.history}</P>
              {history.map((entry) => (
                <Div key={entry.id} type="row" gap="sm" className="items-start justify-between border-l-2 border-border pl-3">
                  <Div type="col">
                    <P>{entry.plan_name}</P>
                    <P size="xs" color="muted">
                      {`${formatDate(entry.start_date ?? entry.created_at)} → ${
                        entry.cancelled_at
                          ? formatDate(entry.cancelled_at)
                          : entry.end_date
                            ? formatDate(entry.end_date)
                            : SUBSCRIPTION_DETAILS.now
                      } · ${planPriceLabel(entry)}`}
                    </P>
                    {entry.cancellation_reason && <P size="xs" color="muted">{entry.cancellation_reason}</P>}
                  </Div>
                  <Badge variant={SUBSCRIPTION_STATUS_BADGE[entry.status]}>{entry.status}</Badge>
                </Div>
              ))}
            </Div>
          </>
        )}
      </Div>
    </ResponsiveModalContainer>
  );
}

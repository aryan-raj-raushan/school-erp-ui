'use client';

import { useMemo, useState } from 'react';
import { ArrowUpDown, Ban, CalendarPlus, Eye, Mail, Play, RefreshCw, Undo2 } from 'lucide-react';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { useSchoolOptions } from '@/hooks/useSchoolOptions';
import {
  SUBSCRIPTIONS_PAGE, SUBSCRIPTION_STATUS_BADGE, SUBSCRIPTION_STATUS_OPTIONS, PLAN_TYPE_OPTIONS,
  CUSTOM_BILLING_MODEL_OPTIONS, CHANGE_PLAN_DIALOG, RENEW_DIALOG, SEAT_CYCLE_OPTIONS, RESTRICTION_MODE_OPTIONS, PAYMENT_METHOD_OPTIONS,
  SUBSCRIPTION_DETAILS, SUBSCRIPTIONS_VIEW_OPTIONS,
} from '@/constants';
import { PERMISSIONS, RESOURCE_LABELS } from '@/constants/permissions.registry';
import {
  Div, P, Button,
  DataTable, type ColumnDef, FilterBar, RowActions, ConfirmDialog,
  FormField, Input, Textarea, CheckboxLabel,
  Badge,
  PageHeader, PageCol,
  ResponsiveSelect, ResponsiveModalContainer,
} from '@/components/ui';
import type { Subscription } from '@/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { SubscriptionMobileForm } from '@/components/platform/SubscriptionMobileForm';
import { ChangePlanDialog } from '@/components/platform/ChangePlanDialog';
import { RenewSubscriptionDialog } from '@/components/platform/RenewSubscriptionDialog';
import { SubscriptionDetails } from '@/components/platform/SubscriptionDetails';
import { canExtendTrial, hasPlanAfterTrial, isSubscriptionLive, planPriceLabel, scheduledChangeLabel, seatUsageLabel } from '@/lib/plan-format';
import { formatDate } from '@/lib/utils';

const RESTRICTABLE_RESOURCES = Object.keys(PERMISSIONS);

export default function SubscriptionsPage() {
  const isMobile = useIsMobile();
  const {
    subscriptions, pagination, isLoading, plans, seatPricing, filters, updateFilters, canManageSubscriptions,
    showModal, openModal, closeModal, form, handleSubmit, isSubmitting, toggleArrayValue,
    cancelSubscription, extendSubscription, renewSubscription, cancelScheduledChange, startScheduledNow,
    sendReminder, refetch,
  } = useSubscriptions();
  const { schools } = useSchoolOptions();
  const [cancelling, setCancelling] = useState<Subscription | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [extending, setExtending] = useState<Subscription | null>(null);
  const [extendDays, setExtendDays] = useState<number>(SUBSCRIPTIONS_PAGE.extendDefaultDays);
  const [isExtending, setIsExtending] = useState(false);
  const [changing, setChanging] = useState<Subscription | null>(null);
  const [renewing, setRenewing] = useState<Subscription | null>(null);
  const [viewing, setViewing] = useState<Subscription | null>(null);

  const planId = form.watch('plan_id');
  const billingModel = form.watch('billing_model');
  const restrictionMode = form.watch('restriction_mode');
  const restrictedResources = form.watch('restricted_resources') ?? [];
  const paymentMethods = form.watch('payment_methods_allowed') ?? [];
  const autoRenew = form.watch('auto_renew');
  const isTrial = form.watch('is_trial');
  const isCancellingTrial = cancelling?.status === 'TRIAL';

  function closeCancelDialog() {
    setCancelling(null);
    setCancelReason('');
  }

  async function handleCancelConfirm() {
    if (!cancelling) return;
    setIsCancelling(true);
    await cancelSubscription(cancelling.id, cancelReason.trim() || undefined);
    setIsCancelling(false);
    closeCancelDialog();
  }

  function closeExtendDialog() {
    setExtending(null);
    setExtendDays(SUBSCRIPTIONS_PAGE.extendDefaultDays);
  }

  async function handleExtendConfirm() {
    if (!extending) return;
    setIsExtending(true);
    await extendSubscription(extending.id, extendDays);
    setIsExtending(false);
    closeExtendDialog();
  }

  const isExtendDaysValid =
    Number.isInteger(extendDays) && extendDays >= 1 && extendDays <= SUBSCRIPTIONS_PAGE.extendMaxDays;

  const columns = useMemo<ColumnDef<Subscription>[]>(
    () => [
      {
        id: 'school',
        header: SUBSCRIPTIONS_PAGE.table.school,
        meta: { primary: true },
        cell: ({ row }) => row.original.school_name ?? '—',
      },
      {
        accessorKey: 'plan_name',
        header: SUBSCRIPTIONS_PAGE.table.plan,
        cell: ({ row: { original: sub } }) => (
          <Div type="col">
            {sub.plan_name}
            <P size="xs" color="muted">{planPriceLabel(sub)}</P>
            {sub.scheduled_change && (
              <P size="xs" color={sub.scheduled_change.blocked_reason ? 'red' : 'muted'}>
                {sub.scheduled_change.blocked_reason ?? scheduledChangeLabel(sub)}
              </P>
            )}
          </Div>
        ),
      },
      {
        id: 'students',
        header: SUBSCRIPTIONS_PAGE.table.students,
        cell: ({ row: { original: sub } }) =>
          isSubscriptionLive(sub) ? seatUsageLabel(sub.active_students, sub.max_students) : '—',
      },
      {
        id: 'staff',
        header: SUBSCRIPTIONS_PAGE.table.staff,
        cell: ({ row: { original: sub } }) =>
          isSubscriptionLive(sub) ? seatUsageLabel(sub.active_staff, sub.max_staff) : '—',
      },
      {
        id: 'status',
        header: SUBSCRIPTIONS_PAGE.table.status,
        cell: ({ row }) => (
          <Badge variant={SUBSCRIPTION_STATUS_BADGE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        id: 'next_bill',
        header: SUBSCRIPTIONS_PAGE.table.nextBill,
        cell: ({ row: { original: sub } }) =>
          isSubscriptionLive(sub) ? formatDate(sub.is_trial && sub.status === 'TRIAL' ? sub.trial_end_date : sub.next_billing_date) : '—',
      },
      {
        id: 'actions',
        header: SUBSCRIPTIONS_PAGE.table.actions,
        cell: ({ row }) => (
          <Div onClick={(e) => e.stopPropagation()}>
          <RowActions
            actions={[
              {
                label: SUBSCRIPTION_DETAILS.viewAction,
                icon: <Eye size={14} />,
                onClick: () => setViewing(row.original),
              },
              {
                label: CHANGE_PLAN_DIALOG.action,
                icon: <ArrowUpDown size={14} />,
                hidden: !canManageSubscriptions || !isSubscriptionLive(row.original),
                onClick: () => setChanging(row.original),
              },
              {
                label: CHANGE_PLAN_DIALOG.startScheduled,
                icon: <Play size={14} />,
                hidden: !canManageSubscriptions || !hasPlanAfterTrial(row.original),
                confirm: {
                  description: CHANGE_PLAN_DIALOG.startScheduledConfirm(
                    row.original.scheduled_change?.terms.plan_name ?? '',
                  ),
                },
                onClick: () => startScheduledNow(row.original.id),
              },
              {
                label: hasPlanAfterTrial(row.original)
                  ? CHANGE_PLAN_DIALOG.dropAfterTrial
                  : CHANGE_PLAN_DIALOG.cancelScheduled,
                icon: <Undo2 size={14} />,
                hidden: !canManageSubscriptions || !row.original.scheduled_change,
                confirm: {
                  description: hasPlanAfterTrial(row.original)
                    ? CHANGE_PLAN_DIALOG.dropAfterTrialConfirm(row.original.scheduled_change?.terms.plan_name ?? '')
                    : CHANGE_PLAN_DIALOG.cancelScheduledConfirm(row.original.plan_name),
                },
                onClick: () => cancelScheduledChange(row.original.id),
              },
              {
                label: RENEW_DIALOG.action,
                icon: <RefreshCw size={14} />,
                hidden:
                  !canManageSubscriptions ||
                  !row.original.end_date ||
                  !['ACTIVE', 'EXPIRED'].includes(row.original.status),
                onClick: () => setRenewing(row.original),
              },
              {
                label: SUBSCRIPTIONS_PAGE.extendTrialAction,
                icon: <CalendarPlus size={14} />,
                hidden: !canManageSubscriptions || !canExtendTrial(row.original),
                onClick: () => setExtending(row.original),
              },
              {
                label: SUBSCRIPTIONS_PAGE.remindAction,
                icon: <Mail size={14} />,
                hidden: !canManageSubscriptions || !row.original.end_date || !isSubscriptionLive(row.original) || hasPlanAfterTrial(row.original),
                confirm: { description: SUBSCRIPTIONS_PAGE.remindConfirm(row.original.school_name ?? 'this school') },
                onClick: () => sendReminder(row.original.id),
              },
              {
                label:
                  row.original.status === 'TRIAL'
                    ? SUBSCRIPTIONS_PAGE.cancelTrialAction
                    : SUBSCRIPTIONS_PAGE.cancelAction,
                icon: <Ban size={14} />,
                variant: 'destructive',
                hidden: !canManageSubscriptions || (row.original.status !== 'ACTIVE' && row.original.status !== 'TRIAL'),
                confirm: false,
                onClick: () => setCancelling(row.original),
              },
            ]}
          />
          </Div>
        ),
      },
    ],
    [canManageSubscriptions, cancelScheduledChange, startScheduledNow, sendReminder],
  );

  if (isMobile && showModal) {
    return (
      <SubscriptionMobileForm
        form={form}
        schools={schools}
        plans={plans}
        seatPricing={seatPricing}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onCancel={closeModal}
      />
    );
  }

  return (
    <PageCol>
      <PageHeader
        title={SUBSCRIPTIONS_PAGE.title}
        subtitle={SUBSCRIPTIONS_PAGE.description}
        illustration="/illustrations/sparkles.svg"
        actions={canManageSubscriptions ? <Button onClick={openModal}>{SUBSCRIPTIONS_PAGE.addButton}</Button> : undefined}
      />

      <FilterBar>
        <ResponsiveSelect
          width="md"
          options={[...SUBSCRIPTIONS_VIEW_OPTIONS]}
          value={filters.latest_only === false ? 'all' : 'current'}
          onChange={(e) => updateFilters({ latest_only: e.target.value === 'current' })}
        />
        <ResponsiveSelect
          width="md"
          options={SUBSCRIPTION_STATUS_OPTIONS}
          customPlaceholder={SUBSCRIPTIONS_PAGE.filters.allStatuses}
          value={filters.status ?? ''}
          onChange={(e) => updateFilters({ status: e.target.value || undefined })}
        />
        <ResponsiveSelect
          width="md"
          options={schools.map((s) => ({ value: s.id, label: s.name }))}
          customPlaceholder={SUBSCRIPTIONS_PAGE.filters.allSchools}
          value={filters.school_id ?? ''}
          onChange={(e) => updateFilters({ school_id: e.target.value || undefined })}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={subscriptions}
        isLoading={isLoading}
        emptyText={SUBSCRIPTIONS_PAGE.empty}
        pagination={pagination ? { ...pagination, onPageChange: (page) => updateFilters({ page }) } : undefined}
        onRowClick={(row) => setViewing(row.original)}
      />

      {viewing && <SubscriptionDetails subscription={viewing} onClose={() => setViewing(null)} />}

      {cancelling && (
        <ConfirmDialog
          destructive
          title={isCancellingTrial ? SUBSCRIPTIONS_PAGE.cancelTrialTitle : SUBSCRIPTIONS_PAGE.cancelTitle}
          description={
            <Div type="col" gap="sm">
              <P color="muted">
                {isCancellingTrial
                  ? SUBSCRIPTIONS_PAGE.cancelTrialDescription(cancelling.school_name ?? 'This school')
                  : SUBSCRIPTIONS_PAGE.cancelDescription(cancelling.school_name ?? 'This school', cancelling.plan_name)}
              </P>
              <Textarea
                rows={3}
                placeholder={SUBSCRIPTIONS_PAGE.cancelPrompt}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </Div>
          }
          confirmLabel={isCancellingTrial ? SUBSCRIPTIONS_PAGE.cancelTrialAction : SUBSCRIPTIONS_PAGE.cancelSubmit}
          cancelLabel={isCancellingTrial ? SUBSCRIPTIONS_PAGE.cancelTrialDismiss : SUBSCRIPTIONS_PAGE.cancelDismiss}
          busy={isCancelling}
          onClose={closeCancelDialog}
          onConfirm={handleCancelConfirm}
        />
      )}

      {extending && (
        <ConfirmDialog
          title={SUBSCRIPTIONS_PAGE.extendTrialAction}
          description={
            <Div type="col" gap="sm">
              <P color="muted">
                {SUBSCRIPTIONS_PAGE.extendTrialDescription(
                  extending.school_name ?? 'This school',
                  formatDate(extending.trial_end_date),
                )}
              </P>
              <FormField label={SUBSCRIPTIONS_PAGE.extendDays}>
                <Input
                  type="number"
                  min={1}
                  max={SUBSCRIPTIONS_PAGE.extendMaxDays}
                  value={Number.isNaN(extendDays) ? '' : extendDays}
                  onChange={(e) => setExtendDays(e.target.valueAsNumber)}
                />
              </FormField>
            </Div>
          }
          confirmLabel={SUBSCRIPTIONS_PAGE.extendSubmit}
          cancelLabel={SUBSCRIPTIONS_PAGE.extendDismiss}
          busy={isExtending}
          confirmDisabled={!isExtendDaysValid}
          onClose={closeExtendDialog}
          onConfirm={handleExtendConfirm}
        />
      )}

      {changing && (
        <ChangePlanDialog
          subscription={changing}
          plans={plans}
          onClose={() => setChanging(null)}
          onChanged={() => {
            setChanging(null);
            refetch();
          }}
        />
      )}

      {renewing && (
        <RenewSubscriptionDialog
          subscription={renewing}
          plans={plans}
          onClose={() => setRenewing(null)}
          onRenew={(payload) => renewSubscription(renewing.id, payload)}
        />
      )}

      {!isMobile && (
      <ResponsiveModalContainer isOpen={showModal} onClose={closeModal} title={SUBSCRIPTIONS_PAGE.form.title}>
        <form onSubmit={handleSubmit}>
          <Div className="px-4 py-4">
            <Div type="col" gap="lg">
              <FormField label={SUBSCRIPTIONS_PAGE.form.school} error={form.formState.errors.school_id?.message}>
                <ResponsiveSelect
                  {...form.register('school_id')}
                  customPlaceholder={SUBSCRIPTIONS_PAGE.placeholders.selectSchool}
                  options={schools.map((s) => ({ value: s.id, label: s.name }))}
                />
              </FormField>

              <Div type="col" gap="md">
                <P color="muted">{SUBSCRIPTIONS_PAGE.form.sections.plan}</P>
                <FormField label={SUBSCRIPTIONS_PAGE.form.existingPlan}>
                  <ResponsiveSelect
                    {...form.register('plan_id')}
                    customPlaceholder={SUBSCRIPTIONS_PAGE.placeholders.selectPlan}
                    options={plans.map((p) => ({ value: p.id, label: p.name }))}
                  />
                </FormField>

                {!planId && (
                  <>
                    <P color="muted" className="text-xs">{SUBSCRIPTIONS_PAGE.form.customPlanHint}</P>
                    <Div type="grid" cols={2} gap="md">
                      <FormField label={SUBSCRIPTIONS_PAGE.form.planName} error={form.formState.errors.plan_name?.message}>
                        <Input placeholder={SUBSCRIPTIONS_PAGE.placeholders.planName} {...form.register('plan_name')} />
                      </FormField>
                      <FormField label={SUBSCRIPTIONS_PAGE.form.planType} error={form.formState.errors.plan_type?.message}>
                        <ResponsiveSelect
                          {...form.register('plan_type')}
                          options={PLAN_TYPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                        />
                      </FormField>
                    </Div>
                    <FormField label={SUBSCRIPTIONS_PAGE.form.billingModel} error={form.formState.errors.billing_model?.message}>
                      <ResponsiveSelect
                        {...form.register('billing_model')}
                        options={CUSTOM_BILLING_MODEL_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                      />
                    </FormField>
                    {billingModel === 'PER_STUDENT' ? (
                      <FormField label={SUBSCRIPTIONS_PAGE.form.pricePerStudent} error={form.formState.errors.price_per_student?.message}>
                        <Input type="number" step="any" placeholder={SUBSCRIPTIONS_PAGE.placeholders.pricePerStudent} {...form.register('price_per_student')} />
                      </FormField>
                    ) : (
                      <FormField label={SUBSCRIPTIONS_PAGE.form.amount} error={form.formState.errors.amount?.message}>
                        <Input type="number" step="any" placeholder={SUBSCRIPTIONS_PAGE.placeholders.amount} {...form.register('amount')} />
                      </FormField>
                    )}
                  </>
                )}

                <Div type="grid" cols={2} gap="md">
                  <FormField
                    label={seatPricing ? SUBSCRIPTIONS_PAGE.form.seats : SUBSCRIPTIONS_PAGE.form.maxStudents}
                    error={form.formState.errors.max_students?.message}
                  >
                    <Input type="number" placeholder={SUBSCRIPTIONS_PAGE.placeholders.maxStudents} {...form.register('max_students')} />
                  </FormField>
                  {!seatPricing && (
                    <FormField label={SUBSCRIPTIONS_PAGE.form.maxStaff} error={form.formState.errors.max_staff?.message}>
                      <Input type="number" placeholder={SUBSCRIPTIONS_PAGE.placeholders.maxStaff} {...form.register('max_staff')} />
                    </FormField>
                  )}
                  {seatPricing?.yearly_discount_percent != null && (
                    <FormField label={SUBSCRIPTIONS_PAGE.form.planType}>
                      <ResponsiveSelect {...form.register('plan_type')} options={[...SEAT_CYCLE_OPTIONS]} />
                    </FormField>
                  )}
                </Div>
                <P color="muted" className="text-xs">
                  {seatPricing ? SUBSCRIPTIONS_PAGE.form.seatsHint : SUBSCRIPTIONS_PAGE.form.limitsHint}
                </P>
                <Div type="grid" cols={2} gap="md">
                  <FormField label={SUBSCRIPTIONS_PAGE.form.startDate} error={form.formState.errors.start_date?.message}>
                    <Input type="date" {...form.register('start_date')} />
                  </FormField>
                  <FormField label={SUBSCRIPTIONS_PAGE.form.endDate} error={form.formState.errors.end_date?.message}>
                    <Input type="date" {...form.register('end_date')} />
                  </FormField>
                </Div>
                <P color="muted" className="text-xs">{SUBSCRIPTIONS_PAGE.form.startDateHint}</P>
                <Div type="row" align="center" gap="xs">
                  <input
                    type="checkbox"
                    id="auto-renew"
                    checked={!!autoRenew}
                    onChange={(e) => form.setValue('auto_renew', e.target.checked, { shouldDirty: true })}
                  />
                  <CheckboxLabel htmlFor="auto-renew">{SUBSCRIPTIONS_PAGE.form.autoRenew}</CheckboxLabel>
                </Div>
                {autoRenew && (
                  <P color="muted" className="text-xs">{SUBSCRIPTIONS_PAGE.form.autoRenewHint}</P>
                )}
                <Div type="row" align="center" gap="xs">
                  <input
                    type="checkbox"
                    id="is-trial"
                    checked={!!isTrial}
                    onChange={(e) => form.setValue('is_trial', e.target.checked, { shouldDirty: true })}
                  />
                  <CheckboxLabel htmlFor="is-trial">{SUBSCRIPTIONS_PAGE.form.trial}</CheckboxLabel>
                </Div>
                {isTrial && (
                  <FormField label={SUBSCRIPTIONS_PAGE.form.trialEndDate} error={form.formState.errors.trial_end_date?.message}>
                    <Input type="date" {...form.register('trial_end_date')} />
                  </FormField>
                )}
                {isTrial && (
                  <P color="muted" className="text-xs">{SUBSCRIPTIONS_PAGE.form.trialHint}</P>
                )}
              </Div>

              <Div type="col" gap="md">
                <P color="muted">{SUBSCRIPTIONS_PAGE.form.sections.policy}</P>
                <Div type="grid" cols={2} gap="md">
                  <FormField label={SUBSCRIPTIONS_PAGE.form.gracePeriod}>
                    <Input type="number" placeholder={SUBSCRIPTIONS_PAGE.placeholders.gracePeriod} {...form.register('grace_period_days')} />
                  </FormField>
                  <FormField label={SUBSCRIPTIONS_PAGE.form.restrictionMode}>
                    <ResponsiveSelect
                      {...form.register('restriction_mode')}
                      options={RESTRICTION_MODE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                    />
                  </FormField>
                </Div>

                {restrictionMode === 'SOFT' && (
                  <FormField label={SUBSCRIPTIONS_PAGE.form.restrictedResources}>
                    <Div type="grid" cols={2} gap="xs">
                      {RESTRICTABLE_RESOURCES.map((resource) => (
                        <Div key={resource} type="row" align="center" gap="xs">
                          <input
                            type="checkbox"
                            id={`restricted-${resource}`}
                            checked={restrictedResources.includes(resource)}
                            onChange={() => toggleArrayValue('restricted_resources', resource)}
                          />
                          <CheckboxLabel htmlFor={`restricted-${resource}`}>
                            {RESOURCE_LABELS[resource] ?? resource}
                          </CheckboxLabel>
                        </Div>
                      ))}
                    </Div>
                  </FormField>
                )}

                <FormField label={SUBSCRIPTIONS_PAGE.form.paymentMethods}>
                  <Div type="grid" cols={2} gap="xs">
                    {PAYMENT_METHOD_OPTIONS.map((method) => (
                      <Div key={method.value} type="row" align="center" gap="xs">
                        <input
                          type="checkbox"
                          id={`payment-${method.value}`}
                          checked={paymentMethods.includes(method.value)}
                          onChange={() => toggleArrayValue('payment_methods_allowed', method.value)}
                        />
                        <CheckboxLabel htmlFor={`payment-${method.value}`}>{method.label}</CheckboxLabel>
                      </Div>
                    ))}
                  </Div>
                </FormField>
              </Div>
            </Div>
          </Div>
          <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
            <Button type="button" variant="outline" onClick={closeModal}>{SUBSCRIPTIONS_PAGE.form.cancel}</Button>
            <Button type="submit" loading={isSubmitting}>{SUBSCRIPTIONS_PAGE.form.submit}</Button>
          </Div>
        </form>
      </ResponsiveModalContainer>
      )}
    </PageCol>
  );
}

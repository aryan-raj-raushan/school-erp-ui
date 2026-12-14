'use client';

import { useMemo } from 'react';
import { Pencil, Power, PowerOff, Trash2 } from 'lucide-react';
import { PLANS_PAGE, CREATE_PLAN_FORM, PLAN_TYPE_OPTIONS, BILLING_MODEL_OPTIONS } from '@/constants';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import type { SubscriptionPlan } from '@/types';
import {
  Div, P, Button, Input, Textarea, CheckboxLabel,
  PageHeader, PageCol,
  DataTable,
  ResponsiveModalContainer, FormField,
  Badge,
  type ColumnDef,
  ResponsiveSelect,
  RowActions,
  MobileFormSheet,
} from '@/components/ui';
import { useIsMobile } from '@/hooks/use-mobile';
import { catalogPriceLabel, planLimitsLabel } from '@/lib/plan-format';
import { SeatPricingFields } from '@/components/platform/SeatPricingFields';

function cycleLabel({ seat_pricing, billing_cycle }: SubscriptionPlan): string {
  if (seat_pricing?.yearly_discount_percent != null) return PLANS_PAGE.seatCycle;
  return PLAN_TYPE_OPTIONS.find((o) => o.value === billing_cycle)?.label ?? billing_cycle;
}

export default function PlansPage() {
  const isMobile = useIsMobile();
  const {
    plans, pagination, isLoading,
    showForm, editingPlan, openCreateForm, openEditForm, closeForm, form, handleSubmit, isSubmitting,
    toggleActive,
    deletePlan,
  } = useSubscriptionPlans();

  const billingModel = form.watch('billing_model');
  const sellsSeats = billingModel === 'PER_SEAT';
  const isPublic = form.watch('is_public');
  const formTitle = editingPlan ? CREATE_PLAN_FORM.editTitle : CREATE_PLAN_FORM.title;
  const submitLabel = editingPlan ? CREATE_PLAN_FORM.submit.edit : CREATE_PLAN_FORM.submit.idle;

  const columns = useMemo<ColumnDef<SubscriptionPlan>[]>(
    () => [
      {
        accessorKey: 'name',
        header: PLANS_PAGE.table.name,
        meta: { primary: true },
      },
      {
        accessorKey: 'billing_model',
        header: PLANS_PAGE.table.billingModel,
        cell: ({ row }) => (
          <Badge variant="default">
            {BILLING_MODEL_OPTIONS.find((o) => o.value === row.original.billing_model)?.label ?? row.original.billing_model}
          </Badge>
        ),
      },
      {
        id: 'price',
        header: PLANS_PAGE.table.price,
        cell: ({ row }) => catalogPriceLabel(row.original),
      },
      {
        accessorKey: 'billing_cycle',
        header: PLANS_PAGE.table.cycle,
        cell: ({ row }) => cycleLabel(row.original),
      },
      {
        id: 'limits',
        header: PLANS_PAGE.table.limits,
        cell: ({ row }) => planLimitsLabel(row.original),
      },
      {
        accessorKey: 'is_public',
        header: PLANS_PAGE.table.visibility,
        cell: ({ row }) => (row.original.is_public ? PLANS_PAGE.visible : PLANS_PAGE.hidden),
      },
      {
        accessorKey: 'is_active',
        header: PLANS_PAGE.table.status,
        cell: ({ row }) => (
          <Badge variant={row.original.is_active ? 'success' : 'default'}>
            {row.original.is_active ? PLANS_PAGE.status.active : PLANS_PAGE.status.inactive}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <RowActions
            actions={[
              {
                label: 'Edit',
                icon: <Pencil size={14} />,
                onClick: () => openEditForm(row.original),
              },
              {
                label: row.original.is_active ? 'Deactivate' : 'Activate',
                icon: row.original.is_active ? <PowerOff size={14} /> : <Power size={14} />,
                onClick: () => toggleActive(row.original),
              },
              {
                label: 'Delete',
                icon: <Trash2 size={14} />,
                variant: 'destructive',
                confirm: {
                  description: `Delete the plan "${row.original.name}"? Plans used by a current subscription can only be deactivated.`,
                },
                onClick: () => deletePlan(row.original),
              },
            ]}
          />
        ),
      },
    ],
    [openEditForm, toggleActive, deletePlan],
  );

  return (
    <PageCol>
      <PageHeader
        title={PLANS_PAGE.title}
        subtitle={pagination ? `${pagination.total} plans` : PLANS_PAGE.description}
        actions={<Button onClick={openCreateForm}>{PLANS_PAGE.addButton}</Button>}
      />

      <DataTable
        columns={columns}
        data={plans}
        isLoading={isLoading}
        emptyText={PLANS_PAGE.empty}
        pagination={pagination ?? undefined}
      />

      {isMobile && (
        <MobileFormSheet
          isOpen={showForm}
          onClose={closeForm}
          title={formTitle}
          form={form}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitLabel={submitLabel}
          cancelLabel={CREATE_PLAN_FORM.cancel}
          fields={[
            {
              kind: 'input',
              name: 'name',
              label: CREATE_PLAN_FORM.labels.name,
              required: true,
              placeholder: CREATE_PLAN_FORM.placeholders.name,
              autoCapitalize: 'words',
            },
            {
              kind: 'chips',
              name: 'billing_model',
              label: CREATE_PLAN_FORM.labels.billing_model,
              required: true,
              options: BILLING_MODEL_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
            },
            {
              kind: 'input',
              type: 'number',
              name: 'price_per_student',
              label: CREATE_PLAN_FORM.labels.price_per_student,
              placeholder: CREATE_PLAN_FORM.placeholders.price_per_student,
              hidden: billingModel !== 'PER_STUDENT',
            },
            {
              kind: 'input',
              type: 'number',
              name: 'flat_amount',
              label: CREATE_PLAN_FORM.labels.flat_amount,
              placeholder: CREATE_PLAN_FORM.placeholders.flat_amount,
              hidden: billingModel !== 'FLAT',
            },
            {
              kind: 'chips',
              hidden: sellsSeats,
              name: 'billing_cycle',
              label: CREATE_PLAN_FORM.labels.billing_cycle,
              required: true,
              options: PLAN_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
            },
            {
              kind: 'row',
              hidden: sellsSeats,
              fields: [
                {
                  kind: 'input',
                  type: 'number',
                  name: 'max_students',
                  label: CREATE_PLAN_FORM.labels.max_students,
                  placeholder: CREATE_PLAN_FORM.placeholders.limit,
                },
                {
                  kind: 'input',
                  type: 'number',
                  name: 'max_staff',
                  label: CREATE_PLAN_FORM.labels.max_staff,
                  placeholder: CREATE_PLAN_FORM.placeholders.limit,
                },
              ],
            },
            {
              kind: 'textarea',
              name: 'description',
              label: CREATE_PLAN_FORM.labels.description,
              placeholder: CREATE_PLAN_FORM.placeholders.description,
            },
            {
              kind: 'toggle',
              name: 'is_public',
              label: CREATE_PLAN_FORM.labels.is_public,
              description: editingPlan ? CREATE_PLAN_FORM.editHint : undefined,
            },
          ]}
        >
          {sellsSeats && <SeatPricingFields form={form} />}
        </MobileFormSheet>
      )}

      {!isMobile && showForm && (
        <ResponsiveModalContainer isOpen={showForm} onClose={closeForm} title={formTitle}>
          <form onSubmit={handleSubmit}>
            <Div className="px-4 py-4">
              <Div type="col" gap="md">
                <FormField label={CREATE_PLAN_FORM.labels.name} error={form.formState.errors.name?.message}>
                  <Input placeholder={CREATE_PLAN_FORM.placeholders.name} {...form.register('name')} />
                </FormField>
                <FormField label={CREATE_PLAN_FORM.labels.billing_model} error={form.formState.errors.billing_model?.message}>
                  <ResponsiveSelect
                    {...form.register('billing_model')}
                    options={BILLING_MODEL_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  />
                </FormField>
                {sellsSeats ? (
                  <SeatPricingFields form={form} />
                ) : (
                  <>
                    {billingModel === 'PER_STUDENT' ? (
                      <FormField label={CREATE_PLAN_FORM.labels.price_per_student} error={form.formState.errors.price_per_student?.message}>
                        <Input type="number" step="any" placeholder={CREATE_PLAN_FORM.placeholders.price_per_student} {...form.register('price_per_student')} />
                      </FormField>
                    ) : (
                      <FormField label={CREATE_PLAN_FORM.labels.flat_amount} error={form.formState.errors.flat_amount?.message}>
                        <Input type="number" step="any" placeholder={CREATE_PLAN_FORM.placeholders.flat_amount} {...form.register('flat_amount')} />
                      </FormField>
                    )}
                    <FormField label={CREATE_PLAN_FORM.labels.billing_cycle} error={form.formState.errors.billing_cycle?.message}>
                      <ResponsiveSelect
                        {...form.register('billing_cycle')}
                        options={PLAN_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                      />
                    </FormField>
                    <Div type="grid" cols={2} gap="md">
                      <FormField label={CREATE_PLAN_FORM.labels.max_students} error={form.formState.errors.max_students?.message}>
                        <Input type="number" min={1} placeholder={CREATE_PLAN_FORM.placeholders.limit} {...form.register('max_students')} />
                      </FormField>
                      <FormField label={CREATE_PLAN_FORM.labels.max_staff} error={form.formState.errors.max_staff?.message}>
                        <Input type="number" min={1} placeholder={CREATE_PLAN_FORM.placeholders.limit} {...form.register('max_staff')} />
                      </FormField>
                    </Div>
                  </>
                )}
                <FormField label={CREATE_PLAN_FORM.labels.description} error={form.formState.errors.description?.message}>
                  <Textarea rows={2} placeholder={CREATE_PLAN_FORM.placeholders.description} {...form.register('description')} />
                </FormField>
                <Div type="row" align="center" gap="xs">
                  <input
                    type="checkbox"
                    id="is-public"
                    checked={!!isPublic}
                    onChange={(e) => form.setValue('is_public', e.target.checked, { shouldDirty: true })}
                  />
                  <CheckboxLabel htmlFor="is-public">{CREATE_PLAN_FORM.labels.is_public}</CheckboxLabel>
                </Div>
                {editingPlan && <P size="xs">{CREATE_PLAN_FORM.editHint}</P>}
              </Div>
            </Div>
            <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
              <Button type="button" variant="outline" onClick={closeForm}>{CREATE_PLAN_FORM.cancel}</Button>
              <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
            </Div>
          </form>
        </ResponsiveModalContainer>
      )}
    </PageCol>
  );
}

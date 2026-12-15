'use client';

import { useMemo, useState } from 'react';
import { BILLING_PAGE, BILLING_TABS, INVOICE_STATUS_BADGE, INVOICE_STATUS_OPTIONS, ONE_TIME_CHARGE_TYPE_OPTIONS, PENDING_PAYMENTS_SECTION, ONE_TIME_CHARGES_SECTION, ONE_TIME_CHARGE_STATUS_BADGE } from '@/constants';
import { useBilling } from '@/hooks/useBilling';
import { useSchoolOptions } from '@/hooks/useSchoolOptions';
import type { Invoice, InvoicePayment, InvoiceStatus, OneTimeCharge } from '@/types';
import type { BillingTab } from '@/constants/invoices.constants';
import { Div, P, Button, Input, Table, TableHead, TableHeadRow, TableHeaderCell, TableBody, TableRow, TableCell, FormField, Badge, Spinner, PageHeader, PageCol, ResponsiveSelect, ResponsiveModalContainer, DataTable, type ColumnDef, RowActions, MobileFormSheet, FilterBar, Tabs } from '@/components/ui';
import { useIsMobile } from '@/hooks/use-mobile';
import { BillingInvoiceSheet, ReasonSheet } from '@/components/platform/InvoiceMobile';
import { BillingExtraItems } from '@/components/platform/BillingExtraItems';
import { Ban, CheckCircle, XCircle } from 'lucide-react';

function fmtDate(v?: string | null): string {
  return v ? new Date(v).toLocaleDateString() : '—';
}

export default function BillingPage() {
  const isMobile = useIsMobile();
  const {
    access,
    invoices, pagination, filters, updateFilters, isLoading,
    activeSubscriptions,
    showGenerateModal, openGenerateModal, closeGenerateModal, generateForm, handleGenerateSubmit, isGenerating,
    extraItems, addExtraItemRow, updateExtraItemRow, removeExtraItemRow,
    showChargeModal, openChargeModal, closeChargeModal, chargeForm, handleChargeSubmit, isAddingCharge,
    schoolInvoiceOptions,
    pendingPayments, isPendingLoading, approvePayment, rejectPayment,
    rejectingPaymentId, setRejectingPaymentId,
    oneTimeCharges, chargesPagination, isChargesLoading, setChargesPage,
    viewingInvoice, isDetailLoading, openInvoice, closeInvoice,
    canAddItems, addItemToInvoice, isAddingItem,
    refreshPendingPayments, pendingInvoiceIds, canVoid, voidInvoice,
    schedule, scheduleTime, setScheduleTime, saveScheduleTime, isSavingSchedule, runScheduleNow, isRunningSchedule,
  } = useBilling();
  const { schools } = useSchoolOptions();
  const visibleTabs = BILLING_TABS.filter((t) =>
    t.value === 'invoices' ? access.canViewBilling : t.value === 'charges' ? access.canManageBilling : access.canApprovePayments,
  );
  const [selectedTab, setTab] = useState<BillingTab>('invoices');
  const tab = visibleTabs.some((t) => t.value === selectedTab) ? selectedTab : visibleTabs[0]?.value;
  const [rejectReason, setRejectReason] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');

  const schoolNameById = useMemo(() => new Map(schools.map((s) => [s.id, s.name])), [schools]);
  const targetInvoiceId = chargeForm.watch('target_invoice_id');

  function handleReject(payment: InvoicePayment) {
    if (!rejectReason.trim()) return;
    rejectPayment(payment, rejectReason.trim());
    setRejectReason('');
  }

  function handleAddItem() {
    const amount = Number(newItemAmount);
    if (!newItemDescription.trim() || !amount || amount <= 0) return;
    addItemToInvoice({
      description: newItemDescription.trim(),
      amount,
      quantity: Number(newItemQty) || 1,
    });
    setNewItemDescription('');
    setNewItemAmount('');
    setNewItemQty('1');
  }

  const invoiceColumns = useMemo<ColumnDef<Invoice>[]>(
    () => [
      {
        id: 'index',
        header: '#',
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'invoice_number',
        header: BILLING_PAGE.table.number,
        meta: { primary: true },
      },
      {
        id: 'school',
        header: BILLING_PAGE.table.school,
        cell: ({ row }) =>
          schoolNameById.get(row.original.school_id) ?? row.original.school_id.slice(0, 8),
      },
      {
        accessorKey: 'total_amount',
        header: BILLING_PAGE.table.total,
        cell: ({ row }) => `₹${row.original.total_amount}`,
      },
      {
        accessorKey: 'amount_paid',
        header: BILLING_PAGE.table.paid,
        cell: ({ row }) => `₹${row.original.amount_paid}`,
      },
      {
        accessorKey: 'status',
        header: BILLING_PAGE.table.status,
        cell: ({ row }) => (
          <Div type="row" gap="xs" wrap>
            <Badge variant={INVOICE_STATUS_BADGE[row.original.status]}>
              {row.original.status}
            </Badge>
            {pendingInvoiceIds.has(row.original.id) && (
              <Badge variant="warning">{BILLING_PAGE.awaitingApproval}</Badge>
            )}
          </Div>
        ),
      },
      {
        accessorKey: 'due_date',
        header: BILLING_PAGE.table.dueDate,
        cell: ({ row }) => fmtDate(row.original.due_date),
      },
      ...(access.canManageBilling
        ? [
            {
              id: 'actions',
              header: 'Actions',
              cell: ({ row }) => (
                <Div onClick={(e) => e.stopPropagation()}>
                  <RowActions
                    actions={[
                      {
                        label: BILLING_PAGE.void.action,
                        icon: <Ban size={14} />,
                        variant: 'destructive',
                        hidden: !canVoid(row.original),
                        confirm: {
                          title: BILLING_PAGE.void.title,
                          description: BILLING_PAGE.void.description(row.original.invoice_number),
                          confirmLabel: BILLING_PAGE.void.confirm,
                        },
                        onClick: () => voidInvoice(row.original),
                      },
                    ]}
                  />
                </Div>
              ),
            } satisfies ColumnDef<Invoice>,
          ]
        : []),
    ],
    [schoolNameById, pendingInvoiceIds, access.canManageBilling, canVoid, voidInvoice],
  );

  const chargeTypeLabel = useMemo(
    () => new Map<string, string>(ONE_TIME_CHARGE_TYPE_OPTIONS.map((o) => [o.value, o.label])),
    [],
  );

  const oneTimeChargeColumns = useMemo<ColumnDef<OneTimeCharge>[]>(
    () => [
      {
        id: 'school',
        header: ONE_TIME_CHARGES_SECTION.table.school,
        cell: ({ row }) =>
          schoolNameById.get(row.original.school_id) ?? row.original.school_id.slice(0, 8),
        meta: { primary: true },
      },
      {
        accessorKey: 'charge_type',
        header: ONE_TIME_CHARGES_SECTION.table.type,
        cell: ({ row }) => chargeTypeLabel.get(row.original.charge_type) ?? row.original.charge_type,
      },
      {
        accessorKey: 'description',
        header: ONE_TIME_CHARGES_SECTION.table.description,
        cell: ({ row }) => row.original.description || '—',
      },
      {
        accessorKey: 'quantity',
        header: ONE_TIME_CHARGES_SECTION.table.quantity,
      },
      {
        accessorKey: 'amount',
        header: ONE_TIME_CHARGES_SECTION.table.amount,
        cell: ({ row }) => `₹${row.original.amount}`,
      },
      {
        accessorKey: 'status',
        header: ONE_TIME_CHARGES_SECTION.table.status,
        cell: ({ row }) => (
          <Badge variant={ONE_TIME_CHARGE_STATUS_BADGE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        accessorKey: 'created_at',
        header: ONE_TIME_CHARGES_SECTION.table.added,
        cell: ({ row }) => fmtDate(row.original.created_at),
      },
    ],
    [schoolNameById, chargeTypeLabel],
  );

  const pendingPaymentColumns: ColumnDef<InvoicePayment>[] = [
    {
      id: 'index',
      header: '#',
      cell: ({ row }) => row.index + 1,
    },
    {
      id: 'school',
      header: PENDING_PAYMENTS_SECTION.table.school,
      meta: { primary: true },
      cell: ({ row }) =>
        schoolNameById.get(row.original.school_id) ?? row.original.school_id.slice(0, 8),
    },
    {
      accessorKey: 'payment_method',
      header: PENDING_PAYMENTS_SECTION.table.method,
    },
    {
      accessorKey: 'amount',
      header: PENDING_PAYMENTS_SECTION.table.amount,
      cell: ({ row }) => `₹${row.original.amount}`,
    },
    {
      id: 'proof',
      header: PENDING_PAYMENTS_SECTION.table.proof,
      cell: ({ row }) =>
        row.original.proof_url ? (
          <a href={row.original.proof_url} target="_blank" rel="noopener noreferrer" className="underline">
            {PENDING_PAYMENTS_SECTION.viewProof}
          </a>
        ) : '—',
    },
    {
      accessorKey: 'created_at',
      header: PENDING_PAYMENTS_SECTION.table.submitted,
      cell: ({ row }) => fmtDate(row.original.created_at),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const payment = row.original;
        if (!isMobile && rejectingPaymentId === payment.id) {
          return (
            <Div type="col" gap="xs">
              <Input
                width="sm"
                placeholder={PENDING_PAYMENTS_SECTION.rejectPrompt}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <Div type="row" gap="xs">
                <Button size="sm" variant="ghost" onClick={() => handleReject(payment)}>
                  {PENDING_PAYMENTS_SECTION.rejectSubmit}
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setRejectingPaymentId(null); setRejectReason(''); }}>
                  {PENDING_PAYMENTS_SECTION.rejectCancel}
                </Button>
              </Div>
            </Div>
          );
        }
        return (
          <RowActions
            actions={[
              {
                label: PENDING_PAYMENTS_SECTION.approve,
                icon: <CheckCircle size={14} className="text-emerald-500" />,
                onClick: () => approvePayment(payment),
              },
              {
                label: PENDING_PAYMENTS_SECTION.reject,
                icon: <XCircle size={14} className="text-red-500" />,
                variant: 'destructive',
                onClick: () => setRejectingPaymentId(payment.id),
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <PageCol>
      <PageHeader
        title={BILLING_PAGE.title}
        subtitle={pagination ? `${pagination.total} invoices` : BILLING_PAGE.description}
        actions={
          access.canManageBilling ? (
            <Div type="row" gap="sm" wrap>
              <Button variant="outline" onClick={openChargeModal}>{BILLING_PAGE.addCharge}</Button>
              <Button onClick={openGenerateModal}>{BILLING_PAGE.generateInvoice}</Button>
            </Div>
          ) : undefined
        }
      />

      {access.canManageBilling && schedule && (
        <Div type="row" gap="md" wrap className="items-end justify-between rounded-xl border border-border/40 px-4 py-3">
          <Div type="col" gap="xs">
            <P>{BILLING_PAGE.schedule.title}</P>
            <P color="muted" className="text-xs">
              {BILLING_PAGE.schedule.description(schedule.time)}{' '}
              {schedule.last_run_at
                ? BILLING_PAGE.schedule.lastRun(new Date(schedule.last_run_at).toLocaleString())
                : BILLING_PAGE.schedule.neverRun}
            </P>
          </Div>
          <Div type="row" gap="sm" wrap className="items-end">
            <FormField label={BILLING_PAGE.schedule.time}>
              <Input type="time" width="sm" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
            </FormField>
            <Button
              variant="outline"
              loading={isSavingSchedule}
              disabled={!scheduleTime || scheduleTime === schedule.time}
              onClick={saveScheduleTime}
            >
              {BILLING_PAGE.schedule.save}
            </Button>
            <Button loading={isRunningSchedule} onClick={runScheduleNow}>
              {BILLING_PAGE.schedule.runNow}
            </Button>
          </Div>
        </Div>
      )}

      {visibleTabs.length > 1 && (
        <Tabs
          options={visibleTabs.map((t) => ({
            value: t.value as BillingTab,
            label: t.value === 'pending' && pendingPayments.length > 0 ? `${t.label} (${pendingPayments.length})` : t.label,
          }))}
          value={tab}
          onChange={(next) => {
            setTab(next);
            if (next === 'pending') refreshPendingPayments();
          }}
          className="w-full sm:w-[30rem]"
        />
      )}

      {tab === 'invoices' && (
        <>
          <FilterBar>
            <ResponsiveSelect
              width="md"
              options={INVOICE_STATUS_OPTIONS}
              customPlaceholder={BILLING_PAGE.filters.allStatuses}
              value={filters.status ?? ''}
              onChange={(e) => updateFilters({ status: (e.target.value || undefined) as InvoiceStatus | undefined })}
            />
            <ResponsiveSelect
              width="md"
              options={schools.map((s) => ({ value: s.id, label: s.name }))}
              customPlaceholder={BILLING_PAGE.filters.allSchools}
              value={filters.school_id ?? ''}
              onChange={(e) => updateFilters({ school_id: e.target.value || undefined })}
            />
          </FilterBar>
          <DataTable
            columns={invoiceColumns}
            data={invoices}
            isLoading={isLoading}
            emptyText={BILLING_PAGE.empty}
            pagination={pagination ? { ...pagination, onPageChange: (page) => updateFilters({ page }) } : undefined}
            onRowClick={(row) => openInvoice(row.original.id)}
            fillViewport
          />
        </>
      )}

      {tab === 'charges' && (
        <DataTable
          columns={oneTimeChargeColumns}
          data={oneTimeCharges}
          isLoading={isChargesLoading}
          emptyText={ONE_TIME_CHARGES_SECTION.empty}
          pagination={chargesPagination ? { ...chargesPagination, onPageChange: setChargesPage } : undefined}
        />
      )}

      {tab === 'pending' && (
        <DataTable
          columns={pendingPaymentColumns}
          data={pendingPayments}
          isLoading={isPendingLoading}
          emptyText={PENDING_PAYMENTS_SECTION.empty}
        />
      )}

      {isMobile && (
        <>
          <MobileFormSheet
            isOpen={showGenerateModal}
            onClose={closeGenerateModal}
            title={BILLING_PAGE.generateForm.title}
            form={generateForm}
            onSubmit={handleGenerateSubmit}
            isSubmitting={isGenerating}
            submitLabel={BILLING_PAGE.generateForm.submit}
            cancelLabel={BILLING_PAGE.generateForm.cancel}
            fields={[
              {
                kind: 'select',
                name: 'subscription_id',
                label: BILLING_PAGE.generateForm.subscription,
                required: true,
                placeholder: 'Select subscription',
                options: activeSubscriptions.map((sub) => ({
                  value: sub.id,
                  label: `${schoolNameById.get(sub.school_id) ?? sub.school_id.slice(0, 8)} — ${sub.plan_name}`,
                })),
              },
              { kind: 'input', type: 'date', name: 'due_date', label: BILLING_PAGE.generateForm.dueDate },
              { kind: 'input', name: 'notes', label: BILLING_PAGE.generateForm.notes },
            ]}
          >
            <BillingExtraItems
              items={extraItems}
              onAdd={addExtraItemRow}
              onUpdate={updateExtraItemRow}
              onRemove={removeExtraItemRow}
              copy={{
                heading: BILLING_PAGE.generateForm.extraItems,
                description: BILLING_PAGE.generateForm.itemDescription,
                amount: BILLING_PAGE.generateForm.itemAmount,
                quantity: BILLING_PAGE.generateForm.itemQuantity,
                remove: BILLING_PAGE.generateForm.remove,
                add: BILLING_PAGE.generateForm.addItem,
              }}
            />
          </MobileFormSheet>

          <MobileFormSheet
            isOpen={showChargeModal}
            onClose={closeChargeModal}
            title={BILLING_PAGE.chargeForm.title}
            form={chargeForm}
            onSubmit={handleChargeSubmit}
            isSubmitting={isAddingCharge}
            submitLabel={
              targetInvoiceId ? BILLING_PAGE.chargeForm.submitToExisting : BILLING_PAGE.chargeForm.submit
            }
            cancelLabel={BILLING_PAGE.chargeForm.cancel}
            fields={[
              {
                kind: 'select',
                name: 'school_id',
                label: BILLING_PAGE.chargeForm.school,
                required: true,
                placeholder: 'Select school',
                options: schools.map((sch) => ({ value: sch.id, label: sch.name })),
              },
              {
                kind: 'select',
                name: 'charge_type',
                label: BILLING_PAGE.chargeForm.chargeType,
                required: true,
                placeholder: 'Select charge type',
                options: ONE_TIME_CHARGE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
              },
              { kind: 'input', name: 'description', label: BILLING_PAGE.chargeForm.description },
              {
                kind: 'row',
                fields: [
                  {
                    kind: 'input',
                    type: 'number',
                    valueAsNumber: true,
                    name: 'amount',
                    label: BILLING_PAGE.chargeForm.amount,
                    required: true,
                  },
                  {
                    kind: 'input',
                    type: 'number',
                    valueAsNumber: true,
                    name: 'quantity',
                    label: BILLING_PAGE.chargeForm.quantity,
                  },
                ],
              },
              {
                kind: 'select',
                name: 'target_invoice_id',
                label: BILLING_PAGE.chargeForm.targetInvoice,
                placeholder: BILLING_PAGE.chargeForm.targetInvoicePlaceholder,
                options: schoolInvoiceOptions.map((inv) => ({
                  value: inv.id,
                  label: `${inv.invoice_number} — ₹${(Number(inv.total_amount) - Number(inv.amount_paid)).toFixed(2)} due`,
                })),
              },
            ]}
          >
            <P className="px-1 text-xs text-muted-foreground">{BILLING_PAGE.chargeForm.targetInvoiceHint}</P>
          </MobileFormSheet>

          <BillingInvoiceSheet
            isOpen={!!viewingInvoice || isDetailLoading}
            isLoading={isDetailLoading}
            invoice={viewingInvoice}
            schoolName={viewingInvoice ? schoolNameById.get(viewingInvoice.school_id) : undefined}
            canAddItems={!!viewingInvoice && canAddItems(viewingInvoice)}
            isAddingItem={isAddingItem}
            onAddItem={addItemToInvoice}
            onClose={closeInvoice}
            copy={{
              title: BILLING_PAGE.detail.title,
              lineItems: BILLING_PAGE.detail.lineItems,
              total: BILLING_PAGE.detail.total,
              amountPaid: BILLING_PAGE.detail.amountPaid,
              balanceDue: BILLING_PAGE.detail.balanceDue,
              addItem: BILLING_PAGE.detail.addItem,
              addItemSubmit: BILLING_PAGE.detail.addItemSubmit,
              finalNotice: BILLING_PAGE.detail.finalNotice,
              itemDescription: BILLING_PAGE.generateForm.itemDescription,
              itemAmount: BILLING_PAGE.generateForm.itemAmount,
              itemQuantity: BILLING_PAGE.generateForm.itemQuantity,
              close: BILLING_PAGE.detail.close,
            }}
          />

          <ReasonSheet
            isOpen={rejectingPaymentId !== null}
            title={PENDING_PAYMENTS_SECTION.reject}
            placeholder={PENDING_PAYMENTS_SECTION.rejectPrompt}
            submitLabel={PENDING_PAYMENTS_SECTION.rejectSubmit}
            cancelLabel={PENDING_PAYMENTS_SECTION.rejectCancel}
            value={rejectReason}
            onChange={setRejectReason}
            onClose={() => {
              setRejectingPaymentId(null);
              setRejectReason('');
            }}
            onSubmit={() => {
              const payment = pendingPayments.find((p) => p.id === rejectingPaymentId);
              if (payment) handleReject(payment);
            }}
          />
        </>
      )}

      {!isMobile && showGenerateModal && (
        <ResponsiveModalContainer isOpen={showGenerateModal} onClose={closeGenerateModal} title={BILLING_PAGE.generateForm.title}>
          <form onSubmit={handleGenerateSubmit}>
            <Div className="px-4 py-4">
              <Div type="col" gap="md">
                <FormField label={BILLING_PAGE.generateForm.subscription} error={generateForm.formState.errors.subscription_id?.message}>
                  <ResponsiveSelect
                    {...generateForm.register('subscription_id', { required: 'Select a subscription' })}
                    customPlaceholder="Select subscription"
                    options={activeSubscriptions.map((s) => ({
                      value: s.id,
                      label: `${schoolNameById.get(s.school_id) ?? s.school_id.slice(0, 8)} — ${s.plan_name}`,
                    }))}
                  />
                </FormField>
                <FormField label={BILLING_PAGE.generateForm.dueDate}>
                  <Input type="date" {...generateForm.register('due_date')} />
                </FormField>
                <FormField label={BILLING_PAGE.generateForm.notes}>
                  <Input {...generateForm.register('notes')} />
                </FormField>

                <Div type="col" gap="sm">
                  <Div type="row" className="items-center justify-between">
                    <P color="muted">{BILLING_PAGE.generateForm.extraItems}</P>
                    <Button type="button" size="sm" variant="outline" onClick={addExtraItemRow}>
                      {BILLING_PAGE.generateForm.addItem}
                    </Button>
                  </Div>
                  {extraItems.map((item, index) => (
                    <Div key={index} type="row" gap="sm" className="items-end">
                      <Input
                        placeholder={BILLING_PAGE.generateForm.itemDescription}
                        value={item.description}
                        onChange={(e) => updateExtraItemRow(index, { description: e.target.value })}
                      />
                      <Input
                        type="number"
                        width="sm"
                        placeholder={BILLING_PAGE.generateForm.itemAmount}
                        value={item.amount || ''}
                        onChange={(e) => updateExtraItemRow(index, { amount: Number(e.target.value) })}
                      />
                      <Input
                        type="number"
                        width="xs"
                        placeholder={BILLING_PAGE.generateForm.itemQuantity}
                        value={item.quantity ?? 1}
                        onChange={(e) => updateExtraItemRow(index, { quantity: Number(e.target.value) })}
                      />
                      <Button type="button" size="sm" variant="ghost" onClick={() => removeExtraItemRow(index)}>
                        {BILLING_PAGE.generateForm.remove}
                      </Button>
                    </Div>
                  ))}
                </Div>
              </Div>
            </Div>
            <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
              <Button type="button" variant="outline" onClick={closeGenerateModal}>{BILLING_PAGE.generateForm.cancel}</Button>
              <Button type="submit" loading={isGenerating}>{BILLING_PAGE.generateForm.submit}</Button>
            </Div>
          </form>
        </ResponsiveModalContainer>
      )}

      {!isMobile && showChargeModal && (
        <ResponsiveModalContainer isOpen={showChargeModal} onClose={closeChargeModal} title={BILLING_PAGE.chargeForm.title}>
          <form onSubmit={handleChargeSubmit}>
            <Div className="px-4 py-4">
              <Div type="col" gap="md">
                <FormField label={BILLING_PAGE.chargeForm.school} error={chargeForm.formState.errors.school_id?.message}>
                  <ResponsiveSelect
                    {...chargeForm.register('school_id', { required: 'Select a school' })}
                    customPlaceholder="Select school"
                    options={schools.map((s) => ({ value: s.id, label: s.name }))}
                  />
                </FormField>
                <FormField label={BILLING_PAGE.chargeForm.chargeType} error={chargeForm.formState.errors.charge_type?.message}>
                  <ResponsiveSelect
                    {...chargeForm.register('charge_type', { required: 'Select a charge type' })}
                    customPlaceholder="Select charge type"
                    options={ONE_TIME_CHARGE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  />
                </FormField>
                <FormField label={BILLING_PAGE.chargeForm.description}>
                  <Input {...chargeForm.register('description')} />
                </FormField>
                <Div type="row" gap="sm">
                  <FormField label={BILLING_PAGE.chargeForm.amount} error={chargeForm.formState.errors.amount?.message}>
                    <Input type="number" {...chargeForm.register('amount', {
                        required: 'Enter an amount',
                        valueAsNumber: true,
                        validate: (v) => v > 0 || 'Amount must be more than 0',
                      })} />
                  </FormField>
                  <FormField label={BILLING_PAGE.chargeForm.quantity} error={chargeForm.formState.errors.quantity?.message}>
                    <Input
                      type="number"
                      width="sm"
                      min={1}
                      defaultValue={1}
                      {...chargeForm.register('quantity', {
                        valueAsNumber: true,
                        validate: (v) => v === undefined || Number.isNaN(v) || (Number.isInteger(v) && v >= 1) || 'Quantity must be a whole number of 1 or more',
                      })}
                    />
                  </FormField>
                </Div>
                <FormField label={BILLING_PAGE.chargeForm.targetInvoice} hint={BILLING_PAGE.chargeForm.targetInvoiceHint}>
                  <ResponsiveSelect
                    {...chargeForm.register('target_invoice_id')}
                    customPlaceholder={BILLING_PAGE.chargeForm.targetInvoicePlaceholder}
                    options={schoolInvoiceOptions.map((inv) => ({
                      value: inv.id,
                      label: `${inv.invoice_number} — ₹${(Number(inv.total_amount) - Number(inv.amount_paid)).toFixed(2)} due`,
                    }))}
                  />
                </FormField>
              </Div>
            </Div>
            <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
              <Button type="button" variant="outline" onClick={closeChargeModal}>{BILLING_PAGE.chargeForm.cancel}</Button>
              <Button type="submit" loading={isAddingCharge}>
                {targetInvoiceId ? BILLING_PAGE.chargeForm.submitToExisting : BILLING_PAGE.chargeForm.submit}
              </Button>
            </Div>
          </form>
        </ResponsiveModalContainer>
      )}

      {!isMobile && (viewingInvoice || isDetailLoading) && (
        <ResponsiveModalContainer
          isOpen={!!viewingInvoice || isDetailLoading}
          onClose={closeInvoice}
          title={viewingInvoice ? `${BILLING_PAGE.detail.title} — ${viewingInvoice.invoice_number}` : BILLING_PAGE.detail.title}
        >
          <Div className="px-4 py-4">
            {isDetailLoading || !viewingInvoice ? (
              <Spinner />
            ) : (
              <Div type="col" gap="lg">
                <Div type="row" gap="sm" className="items-center justify-between">
                  <Badge variant={INVOICE_STATUS_BADGE[viewingInvoice.status]}>{viewingInvoice.status}</Badge>
                  <P color="muted">{schoolNameById.get(viewingInvoice.school_id) ?? viewingInvoice.school_id.slice(0, 8)}</P>
                </Div>

                <Div type="col" gap="sm">
                  <P color="muted">{BILLING_PAGE.detail.lineItems}</P>
                  <Table>
                    <TableHead>
                      <TableHeadRow>
                        <TableHeaderCell>Description</TableHeaderCell>
                        <TableHeaderCell>Qty</TableHeaderCell>
                        <TableHeaderCell>Amount</TableHeaderCell>
                      </TableHeadRow>
                    </TableHead>
                    <TableBody>
                      {viewingInvoice.line_items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell primary>{item.description}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>₹{item.amount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Div>

                <Div type="col" gap="xs">
                  <Div type="row" className="justify-between">
                    <P>{BILLING_PAGE.detail.total}</P>
                    <P>₹{viewingInvoice.total_amount}</P>
                  </Div>
                  <Div type="row" className="justify-between">
                    <P color="muted">{BILLING_PAGE.detail.amountPaid}</P>
                    <P>₹{viewingInvoice.amount_paid}</P>
                  </Div>
                  <Div type="row" className="justify-between">
                    <P>{BILLING_PAGE.detail.balanceDue}</P>
                    <P>₹{(Number(viewingInvoice.total_amount) - Number(viewingInvoice.amount_paid)).toFixed(2)}</P>
                  </Div>
                </Div>

                {canAddItems(viewingInvoice) ? (
                  <Div type="col" gap="sm">
                    <P color="muted">{BILLING_PAGE.detail.addItem}</P>
                    <Div type="row" gap="sm" className="items-end">
                      <Input
                        placeholder={BILLING_PAGE.generateForm.itemDescription}
                        value={newItemDescription}
                        onChange={(e) => setNewItemDescription(e.target.value)}
                      />
                      <Input
                        type="number"
                        width="sm"
                        placeholder={BILLING_PAGE.generateForm.itemAmount}
                        value={newItemAmount}
                        onChange={(e) => setNewItemAmount(e.target.value)}
                      />
                      <Input
                        type="number"
                        width="xs"
                        placeholder={BILLING_PAGE.generateForm.itemQuantity}
                        value={newItemQty}
                        onChange={(e) => setNewItemQty(e.target.value)}
                      />
                      <Button type="button" size="sm" loading={isAddingItem} onClick={handleAddItem}>
                        {BILLING_PAGE.detail.addItemSubmit}
                      </Button>
                    </Div>
                  </Div>
                ) : (
                  <P color="muted" className="text-xs">{BILLING_PAGE.detail.finalNotice}</P>
                )}
              </Div>
            )}
          </Div>
          <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
            <Button type="button" variant="outline" onClick={closeInvoice}>{BILLING_PAGE.detail.close}</Button>
          </Div>
        </ResponsiveModalContainer>
      )}
    </PageCol>
  );
}

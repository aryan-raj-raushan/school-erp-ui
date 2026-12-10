'use client';

import { useMemo, useState } from 'react';
import {
  RFID_INVENTORY_PAGE, CREATE_DEVICE_FORM, ASSIGN_DEVICE_FORM,
  RFID_DEVICE_STATUS_BADGE, RFID_DEVICE_STATUS_OPTIONS, ONE_TIME_CHARGE_TYPE_OPTIONS,
} from '@/constants';
import { useRfidInventory } from '@/hooks/useRfidInventory';
import { useSchoolOptions } from '@/hooks/useSchoolOptions';
import type { RfidDevice, DiscoveredRfidDevice } from '@/types';
import {
  Div, Button, Input, CheckboxLabel,
  PageHeader, PageCol, FilterBar,
  DataTable,
  ResponsiveModalContainer, FormField,
  Badge,
  type ColumnDef,
  ResponsiveSelect,
  RowActions,
  MobileFormSheet,
  SectionCard,
  Tabs,
  DatePicker,
} from '@/components/ui';
import { Undo2, Wrench, UserPlus, Trash2, RefreshCw, Link2 } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

type RfidTab = 'inventory' | 'discovered';

function fmtDate(v?: string | null): string {
  return v ? new Date(v).toLocaleDateString() : '—';
}

function fmtDateTime(v?: string | null): string {
  return v ? new Date(v).toLocaleString() : '—';
}

export default function RfidInventoryPage() {
  const isMobile = useIsMobile();
  const {
    devices, pagination, filters, isLoading, updateFilters,
    discovered, isLoadingDiscovered, refetchDiscovered, openMapModal,
    showCreateModal, openCreateModal, closeCreateModal, createForm, handleCreateSubmit, isCreating,
    assigningDevice, openAssignModal, closeAssignModal, assignForm, handleAssignSubmit, isAssigning,
    installDevice, returnDevice, deleteDevice,
  } = useRfidInventory();
  const { schools } = useSchoolOptions();
  const [tab, setTab] = useState<RfidTab>('inventory');

  const schoolNameById = useMemo(() => new Map(schools.map((s) => [s.id, s.name])), [schools]);
  const assignableSchoolOptions = useMemo(
    () => schools.filter((s) => s.is_active).map((s) => ({ value: s.id, label: s.name })),
    [schools],
  );
  const billable = assignForm.watch('billable');

  const columns = useMemo<ColumnDef<RfidDevice>[]>(
    () => [
      {
        accessorKey: 'device_identifier',
        header: RFID_INVENTORY_PAGE.table.identifier,
        meta: { primary: true },
      },
      {
        accessorKey: 'device_model',
        header: RFID_INVENTORY_PAGE.table.model,
        cell: ({ row }) => row.original.device_model ?? '—',
      },
      {
        accessorKey: 'status',
        header: RFID_INVENTORY_PAGE.table.status,
        cell: ({ row }) => (
          <Badge variant={RFID_DEVICE_STATUS_BADGE[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        id: 'school',
        header: RFID_INVENTORY_PAGE.table.school,
        cell: ({ row }) =>
          row.original.assigned_school_id
            ? (schoolNameById.get(row.original.assigned_school_id) ?? row.original.assigned_school_id.slice(0, 8))
            : '—',
      },
      {
        accessorKey: 'installation_date',
        header: RFID_INVENTORY_PAGE.table.installDate,
        cell: ({ row }) => fmtDate(row.original.installation_date),
      },
      {
        accessorKey: 'warranty_expiry',
        header: RFID_INVENTORY_PAGE.table.warranty,
        cell: ({ row }) => fmtDate(row.original.warranty_expiry),
      },
      {
        accessorKey: 'last_seen_at',
        header: RFID_INVENTORY_PAGE.table.lastSeen,
        cell: ({ row }) => fmtDateTime(row.original.last_seen_at),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <RowActions
              actions={[
                {
                  label: RFID_INVENTORY_PAGE.actions.assign,
                  icon: <UserPlus size={14} />,
                  hidden: status !== 'IN_STOCK' && status !== 'RETURNED',
                  onClick: () => openAssignModal(row.original),
                },
                {
                  label: RFID_INVENTORY_PAGE.actions.install,
                  icon: <Wrench size={14} />,
                  hidden: status !== 'ASSIGNED',
                  onClick: () => installDevice(row.original),
                },
                {
                  label: RFID_INVENTORY_PAGE.actions.return,
                  icon: <Undo2 size={14} />,
                  hidden: status !== 'ASSIGNED' && status !== 'INSTALLED',
                  onClick: () => returnDevice(row.original),
                },
                {
                  label: 'Delete',
                  icon: <Trash2 size={14} />,
                  variant: 'destructive',
                  hidden: status !== 'IN_STOCK' && status !== 'RETURNED',
                  confirm: {
                    description: `Delete device ${row.original.device_identifier}? This cannot be undone.`,
                  },
                  onClick: () => deleteDevice(row.original),
                },
              ]}
            />
          );
        },
      },
    ],
    [schoolNameById, openAssignModal, installDevice, returnDevice, deleteDevice],
  );

  const discoveredColumns = useMemo<ColumnDef<DiscoveredRfidDevice>[]>(
    () => [
      {
        accessorKey: 'device_identifier',
        header: RFID_INVENTORY_PAGE.discovered.table.identifier,
        meta: { primary: true },
      },
      {
        accessorKey: 'last_seen_at',
        header: RFID_INVENTORY_PAGE.discovered.table.lastSeen,
        cell: ({ row }) => fmtDateTime(row.original.last_seen_at),
      },
      {
        accessorKey: 'tap_count',
        header: RFID_INVENTORY_PAGE.discovered.table.taps,
      },
      {
        accessorKey: 'last_card',
        header: RFID_INVENTORY_PAGE.discovered.table.lastCard,
      },
      {
        id: 'inventory',
        header: RFID_INVENTORY_PAGE.discovered.table.inventory,
        cell: ({ row }) =>
          row.original.status ? (
            <Badge variant={RFID_DEVICE_STATUS_BADGE[row.original.status]}>{row.original.status}</Badge>
          ) : (
            <Badge variant="info">{RFID_INVENTORY_PAGE.discovered.notInInventory}</Badge>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <Button size="xs" variant="outline" onClick={() => openMapModal(row.original)}>
            <Link2 size={12} className="mr-1" />
            {RFID_INVENTORY_PAGE.discovered.map}
          </Button>
        ),
      },
    ],
    [openMapModal],
  );

  return (
    <PageCol>
      <PageHeader
        title={RFID_INVENTORY_PAGE.title}
        subtitle={pagination ? `${pagination.total} devices` : RFID_INVENTORY_PAGE.description}
        actions={<Button onClick={openCreateModal}>{RFID_INVENTORY_PAGE.addButton}</Button>}
      />

      <Tabs
        options={[
          { value: 'inventory' as RfidTab, label: RFID_INVENTORY_PAGE.tabs.inventory },
          {
            value: 'discovered' as RfidTab,
            label: discovered.length > 0
              ? `${RFID_INVENTORY_PAGE.tabs.discovered} (${discovered.length})`
              : RFID_INVENTORY_PAGE.tabs.discovered,
          },
        ]}
        value={tab}
        onChange={setTab}
        className="w-full sm:w-96"
      />

      {tab === 'discovered' ? (
        <SectionCard
          title={RFID_INVENTORY_PAGE.discovered.title}
          subtitle={RFID_INVENTORY_PAGE.discovered.subtitle}
          actions={
            <Button size="sm" variant="outline" onClick={refetchDiscovered} loading={isLoadingDiscovered}>
              <RefreshCw size={13} className="mr-1.5" />
              {RFID_INVENTORY_PAGE.discovered.refresh}
            </Button>
          }
        >
          <DataTable
            columns={discoveredColumns}
            data={discovered}
            isLoading={isLoadingDiscovered}
            emptyText={RFID_INVENTORY_PAGE.discovered.empty}
          />
        </SectionCard>
      ) : (
        <>
          <FilterBar>
            <Input
              width="md"
              placeholder={RFID_INVENTORY_PAGE.filters.search}
              value={filters.search ?? ''}
              onChange={(e) => updateFilters({ search: e.target.value || undefined })}
            />
            <ResponsiveSelect
              width="md"
              value={filters.status ?? ''}
              onChange={(e) => updateFilters({ status: (e.target.value || undefined) as RfidDevice['status'] | undefined })}
              customPlaceholder={RFID_INVENTORY_PAGE.filters.allStatuses}
              options={RFID_DEVICE_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            />
            <ResponsiveSelect
              width="md"
              value={filters.school_id ?? ''}
              onChange={(e) => updateFilters({ school_id: e.target.value || undefined })}
              customPlaceholder={RFID_INVENTORY_PAGE.filters.allSchools}
              options={schools.map((s) => ({ value: s.id, label: s.name }))}
            />
            <DatePicker
              value={filters.from_date}
              onChange={(value) => updateFilters({ from_date: value || undefined })}
              placeholder={RFID_INVENTORY_PAGE.filters.fromDate}
              maxDate={filters.to_date ? new Date(filters.to_date) : undefined}
            />
            <DatePicker
              value={filters.to_date}
              onChange={(value) => updateFilters({ to_date: value || undefined })}
              placeholder={RFID_INVENTORY_PAGE.filters.toDate}
              minDate={filters.from_date ? new Date(filters.from_date) : undefined}
            />
          </FilterBar>

          <DataTable
            columns={columns}
            data={devices}
            isLoading={isLoading}
            emptyText={RFID_INVENTORY_PAGE.empty}
            pagination={pagination ? { ...pagination, onPageChange: (page) => updateFilters({ page }) } : undefined}
          />
        </>
      )}

      {isMobile && (
        <MobileFormSheet
          isOpen={showCreateModal}
          onClose={closeCreateModal}
          title={CREATE_DEVICE_FORM.title}
          form={createForm}
          onSubmit={handleCreateSubmit}
          isSubmitting={isCreating}
          submitLabel={CREATE_DEVICE_FORM.submit.idle}
          cancelLabel={CREATE_DEVICE_FORM.cancel}
          fields={[
            {
              kind: 'input',
              name: 'device_identifier',
              label: CREATE_DEVICE_FORM.labels.device_identifier,
              required: true,
              placeholder: CREATE_DEVICE_FORM.placeholders.device_identifier,
              autoCapitalize: 'characters',
            },
            {
              kind: 'input',
              name: 'device_model',
              label: CREATE_DEVICE_FORM.labels.device_model,
              placeholder: CREATE_DEVICE_FORM.placeholders.device_model,
            },
            {
              kind: 'row',
              fields: [
                { kind: 'input', type: 'date', name: 'purchase_date', label: CREATE_DEVICE_FORM.labels.purchase_date },
                { kind: 'input', type: 'date', name: 'warranty_expiry', label: CREATE_DEVICE_FORM.labels.warranty_expiry },
              ],
            },
            { kind: 'textarea', name: 'notes', label: CREATE_DEVICE_FORM.labels.notes },
          ]}
        />
      )}

      {!isMobile && showCreateModal && (
        <ResponsiveModalContainer isOpen={showCreateModal} onClose={closeCreateModal} title={CREATE_DEVICE_FORM.title}>
          <form onSubmit={handleCreateSubmit}>
            <Div className="px-4 py-4">
              <Div type="col" gap="md">
                <FormField label={CREATE_DEVICE_FORM.labels.device_identifier} error={createForm.formState.errors.device_identifier?.message}>
                  <Input placeholder={CREATE_DEVICE_FORM.placeholders.device_identifier} {...createForm.register('device_identifier', {
                    required: 'Device identifier is required',
                    validate: (v) => v.trim().length > 0 || 'Device identifier is required',
                  })} />
                </FormField>
                <FormField label={CREATE_DEVICE_FORM.labels.device_model}>
                  <Input placeholder={CREATE_DEVICE_FORM.placeholders.device_model} {...createForm.register('device_model')} />
                </FormField>
                <Div type="grid" cols={2} gap="md">
                  <FormField label={CREATE_DEVICE_FORM.labels.purchase_date}>
                    <Input type="date" max={new Date().toISOString().slice(0, 10)} {...createForm.register('purchase_date')} />
                  </FormField>
                  <FormField label={CREATE_DEVICE_FORM.labels.warranty_expiry}>
                    <Input type="date" {...createForm.register('warranty_expiry')} />
                  </FormField>
                </Div>
                <FormField label={CREATE_DEVICE_FORM.labels.notes}>
                  <Input {...createForm.register('notes')} />
                </FormField>
              </Div>
            </Div>
            <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
              <Button type="button" variant="outline" onClick={closeCreateModal}>{CREATE_DEVICE_FORM.cancel}</Button>
              <Button type="submit" loading={isCreating}>{CREATE_DEVICE_FORM.submit.idle}</Button>
            </Div>
          </form>
        </ResponsiveModalContainer>
      )}

      {isMobile && (
        <MobileFormSheet
          isOpen={!!assigningDevice}
          onClose={closeAssignModal}
          title={assigningDevice ? `${ASSIGN_DEVICE_FORM.title} — ${assigningDevice.device_identifier}` : ASSIGN_DEVICE_FORM.title}
          form={assignForm}
          onSubmit={handleAssignSubmit}
          isSubmitting={isAssigning}
          submitLabel={ASSIGN_DEVICE_FORM.submit}
          cancelLabel={ASSIGN_DEVICE_FORM.cancel}
          fields={[
            {
              kind: 'select',
              name: 'school_id',
              label: ASSIGN_DEVICE_FORM.labels.school,
              required: true,
              placeholder: 'Select school',
              options: assignableSchoolOptions,
            },
            { kind: 'toggle', name: 'billable', label: ASSIGN_DEVICE_FORM.labels.billable },
            {
              kind: 'chips',
              name: 'charge_type',
              label: ASSIGN_DEVICE_FORM.labels.charge_type,
              hidden: !billable,
              options: ONE_TIME_CHARGE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
            },
            {
              kind: 'input',
              type: 'number',
              valueAsNumber: true,
              name: 'charge_amount',
              label: ASSIGN_DEVICE_FORM.labels.charge_amount,
              hidden: !billable,
            },
          ]}
        />
      )}

      {!isMobile && assigningDevice && (
        <ResponsiveModalContainer
          isOpen={!!assigningDevice}
          onClose={closeAssignModal}
          title={`${ASSIGN_DEVICE_FORM.title} — ${assigningDevice.device_identifier}`}
        >
          <form onSubmit={handleAssignSubmit}>
            <Div className="px-4 py-4">
              <Div type="col" gap="md">
                <FormField label={ASSIGN_DEVICE_FORM.labels.school} error={assignForm.formState.errors.school_id?.message}>
                  <ResponsiveSelect
                    {...assignForm.register('school_id', { required: 'Select a school' })}
                    customPlaceholder="Select school"
                    options={assignableSchoolOptions}
                  />
                </FormField>
                <Div type="row" align="center" gap="xs">
                  <input type="checkbox" id="billable" {...assignForm.register('billable')} />
                  <CheckboxLabel htmlFor="billable">{ASSIGN_DEVICE_FORM.labels.billable}</CheckboxLabel>
                </Div>
                {billable && (
                  <>
                    <FormField label={ASSIGN_DEVICE_FORM.labels.charge_type}>
                      <ResponsiveSelect
                        {...assignForm.register('charge_type')}
                        options={ONE_TIME_CHARGE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                      />
                    </FormField>
                    <FormField label={ASSIGN_DEVICE_FORM.labels.charge_amount}>
                      <Input type="number" {...assignForm.register('charge_amount', { valueAsNumber: true })} />
                    </FormField>
                  </>
                )}
              </Div>
            </Div>
            <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
              <Button type="button" variant="outline" onClick={closeAssignModal}>{ASSIGN_DEVICE_FORM.cancel}</Button>
              <Button type="submit" loading={isAssigning}>{ASSIGN_DEVICE_FORM.submit}</Button>
            </Div>
          </form>
        </ResponsiveModalContainer>
      )}
    </PageCol>
  );
}

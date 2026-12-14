'use client';

import { Suspense, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useLeaveTypes } from '@/hooks/leave/useLeaveTypes';
import { PageHeader } from '@/components/ui/page-header';
import {
  Div,
  P,
  Button,
  Badge,
  Spinner,
  DataTable,
  type ColumnDef,
  PageCol,
  FilterBar,
  ResponsiveSelect,
  RowActions,
} from '@/components/ui';
import {
  LEAVE_TYPE_PAGE,
  LEAVE_VALIDITY_OPTIONS,
  LEAVE_PAY_TYPE_OPTIONS,
  LEAVE_VALIDITY_LABEL,
  LEAVE_PAY_TYPE_LABEL,
} from '@/constants/emp-leave.constants';
import type { LeavePayType, LeaveTypeFilters, LeaveType, LeaveValidity } from '@/types/leave.types';
import { PERMISSIONS } from '@/constants/permissions.registry';

function LeaveTypeContent() {
  const router = useRouter();

  const { leaveTypes, pagination, filters, isLoading, updateFilters, deleteLeaveType } =
    useLeaveTypes({ is_enabled: undefined });

  function handleFilterChange(next: Partial<LeaveTypeFilters>) {
    updateFilters(next);
  }

  const columns = useMemo<ColumnDef<LeaveType>[]>(
    () => [
      {
        id: 'index',
        header: LEAVE_TYPE_PAGE.table.sno,
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: 'leave_name',
        header: LEAVE_TYPE_PAGE.table.leaveName,
        meta: { primary: true },
      },
      {
        accessorKey: 'leave_validity',
        header: LEAVE_TYPE_PAGE.table.validity,
        cell: ({ row }) => (
          <Badge variant="secondary">
            {LEAVE_VALIDITY_LABEL[row.original.leave_validity]}
          </Badge>
        ),
      },
      {
        accessorKey: 'leave_pay_type',
        header: LEAVE_TYPE_PAGE.table.payType,
        cell: ({ row }) => (
          <Badge
            variant={row.original.leave_pay_type === 'PAID' ? 'success' : 'warning'}
          >
            {LEAVE_PAY_TYPE_LABEL[row.original.leave_pay_type]}
          </Badge>
        ),
      },
      {
        accessorKey: 'leave_count_days',
        header: LEAVE_TYPE_PAGE.table.days,
        cell: ({ row }) => (
          <P className="font-medium">{row.original.leave_count_days} days</P>
        ),
      },
      {
        accessorKey: 'is_enabled',
        header: LEAVE_TYPE_PAGE.table.status,
        cell: ({ row }) => (
          <Badge variant={row.original.is_enabled ? 'success' : 'secondary'}>
            {row.original.is_enabled ? 'Enabled' : 'Disabled'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: LEAVE_TYPE_PAGE.table.actions,
        cell: ({ row }) => (
          <RowActions
            onView={() => router.push(`/leave/type/view?id=${row.original.id}`)}
            actions={[
              {
                label: LEAVE_TYPE_PAGE.buttons.edit,
                permission: PERMISSIONS.leave.approve,
                icon: <Pencil size={14} />,
                onClick: () =>
                  router.push(`/leave/type/view?id=${row.original.id}&edit=true`),
              },
              {
                label: LEAVE_TYPE_PAGE.buttons.delete,
                permission: PERMISSIONS.leave.approve,
                icon: <Trash2 size={14} />,
                variant: 'destructive',
                confirm: {
                  description: `Delete ${row.original.leave_name}? This action cannot be undone.`,
                },
                onClick: () => deleteLeaveType(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [router, deleteLeaveType],
  );

  return (
    <PageCol>
      <PageHeader
        title={LEAVE_TYPE_PAGE.pageHeading.title}
        subtitle={pagination ? `${pagination.total} leave types` : ''}
        actions={
          <Button permission={PERMISSIONS.leave.approve} onClick={() => router.push('/leave/type/create-new')}>
            <Plus size={16} />
            {LEAVE_TYPE_PAGE.buttons.addLeaveType}
          </Button>
        }
      />

      <FilterBar>
        <ResponsiveSelect
          width="sm"
          value={filters.leave_validity ?? ''}
          onChange={(e) =>
            handleFilterChange({
              leave_validity: (e.target.value as LeaveValidity) || undefined,
            })
          }
          customPlaceholder={LEAVE_VALIDITY_OPTIONS.find((o) => o.value === '')?.label}
          options={LEAVE_VALIDITY_OPTIONS.filter((o) => o.value !== '').map((o) => ({ value: o.value, label: o.label }))}
        />

        <ResponsiveSelect
          width="sm"
          value={filters.leave_pay_type ?? ''}
          onChange={(e) =>
            handleFilterChange({
              leave_pay_type: (e.target.value as LeavePayType) || undefined,
            })
          }
          customPlaceholder={LEAVE_PAY_TYPE_OPTIONS.find((o) => o.value === '')?.label}
          options={LEAVE_PAY_TYPE_OPTIONS.filter((o) => o.value !== '').map((o) => ({ value: o.value, label: o.label }))}
        />

        <ResponsiveSelect
          width="sm"
          value={
            filters.is_enabled === undefined ? '' : String(filters.is_enabled)
          }
          onChange={(e) =>
            handleFilterChange({
              is_enabled:
                e.target.value === '' ? undefined : e.target.value === 'true',
            })
          }
          customPlaceholder="All Status"
          options={[
            { value: 'true', label: 'Enabled' },
            { value: 'false', label: 'Disabled' },
          ]}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={leaveTypes}
        isLoading={isLoading}
        emptyText={LEAVE_TYPE_PAGE.table.noEntry}
        pagination={pagination ? { ...pagination, onPageChange: (page) => updateFilters({ page }) } : undefined}
      />
    </PageCol>
  );
}

export default function LeaveTypePage() {
  return (
    <Suspense
      fallback={
        <Div type="row" justify="center" className="py-20">
          <Spinner size="lg" />
        </Div>
      }
    >
      <LeaveTypeContent />
    </Suspense>
  );
}
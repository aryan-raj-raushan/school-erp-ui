'use client';

import { useMemo } from 'react';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { ACADEMIC_YEARS_PAGE } from '@/constants';
import {
  Div, Button,
  PageHeader, PageCol,
  DataTable,
  Badge, Icon,
  type ColumnDef,
} from '@/components/ui';
import { Pencil } from 'lucide-react';
import { PERMISSIONS } from '@/constants/permissions.registry';

type AcademicYearRow = {
  id: string;
  name: string;
  session_code?: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_enabled: boolean;
};

export default function AcademicYearsPage() {
  const {
    years, isLoading,
    setCurrent,
    navigateToNew, navigateToEdit,
  } = useAcademicYears();

  const columns = useMemo<ColumnDef<AcademicYearRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: ACADEMIC_YEARS_PAGE.table.name,
        meta: { primary: true },
      },
      {
        accessorKey: "session_code",
        header: ACADEMIC_YEARS_PAGE.table.sessionCode,
        cell: ({ row }) => row.original.session_code ?? '—',
      },
      {
        id: "start_date",
        header: ACADEMIC_YEARS_PAGE.table.startDate,
        cell: ({ row }) => new Date(row.original.start_date).toLocaleDateString(),
      },
      {
        id: "end_date",
        header: ACADEMIC_YEARS_PAGE.table.endDate,
        cell: ({ row }) => new Date(row.original.end_date).toLocaleDateString(),
      },
      {
        id: "status",
        header: ACADEMIC_YEARS_PAGE.table.status,
        cell: ({ row }) => (
          <Div type="col" gap="xs" align="start">
            {row.original.is_current && (
              <Badge variant="success">{ACADEMIC_YEARS_PAGE.status.current}</Badge>
            )}
            <Badge variant={row.original.is_enabled ? 'success' : 'default'}>
              {row.original.is_enabled ? ACADEMIC_YEARS_PAGE.status.enabled : ACADEMIC_YEARS_PAGE.status.disabled}
            </Badge>
          </Div>
        ),
      },
      {
        id: "actions",
        header: ACADEMIC_YEARS_PAGE.table.actions,
        cell: ({ row }) => (
          <Div type="row" gap="xs">
            <Button permission={PERMISSIONS.academic_years.update} size="sm" variant="ghost" onClick={() => navigateToEdit(row.original.id)}>
              <Icon icon={Pencil} type="sm" />
            </Button>
            {!row.original.is_current && (
              <Button permission={PERMISSIONS.academic_years.update} size="sm" variant="outline" onClick={() => setCurrent(row.original.id)}>
                {ACADEMIC_YEARS_PAGE.setCurrentButton}
              </Button>
            )}
          </Div>
        ),
      },
    ],
    [navigateToEdit, setCurrent]
  );

  return (
    <PageCol>
      <PageHeader
        title={ACADEMIC_YEARS_PAGE.title}
        subtitle={ACADEMIC_YEARS_PAGE.description}
        illustration="/illustrations/graduation.svg"
        actions={
          <Button permission={PERMISSIONS.academic_years.create} onClick={navigateToNew}>
            {ACADEMIC_YEARS_PAGE.addButton}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={years.map((year) => ({
          ...year,
          session_code: year.session_code ?? undefined,
        }))}
        isLoading={isLoading}
        emptyText={ACADEMIC_YEARS_PAGE.empty}
      />
    </PageCol>
  );
}

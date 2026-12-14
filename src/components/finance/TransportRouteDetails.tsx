'use client';

import {
  Button,
  Div,
  FormField,
  Input,
  P,
  ResponsiveSelect,
  Spinner,
  confirmAction,
} from '@/components/ui';
import { MultiSelect } from '@/components/ui/multi-select';
import { PERMISSIONS } from '@/constants/permissions.registry';
import { formatPersonName } from '@/constants/person.constants';
import { useTransportRoute } from '@/hooks/useTransportRoute';
import type { RouteStudent } from '@/services/fees.service';

interface TransportRouteDetailsProps {
  routeId: string;
  academicYearId: string;
}

export function TransportRouteDetails({ routeId, academicYearId }: TransportRouteDetailsProps) {
  const {
    isLoading,
    feeTypes, amounts, setAmount, saveFees, isSavingFees,
    riders, removeRider,
    placement, selectClass, selectSection,
    available, selectedIds, setSelectedIds,
    startDate, setStartDate,
    assign, isAssigning,
  } = useTransportRoute(routeId, academicYearId);

  async function confirmRemove(rider: RouteStudent) {
    const confirmed = await confirmAction({
      title: `Remove ${formatPersonName(rider)} from this route?`,
      description: "Their unpaid transport bills from next month on are cancelled. This month's bill stays.",
      confirmLabel: 'Remove',
      destructive: true,
    });
    if (confirmed) await removeRider(rider.student_id);
  }

  if (isLoading) return <Div type="row" className="flex justify-center py-6"><Spinner /></Div>;

  return (
    <Div type="col" gap="lg">
      <Div type="col" gap="sm">
        <P color="default" weight="semibold">Route fees</P>
        {feeTypes.length === 0 ? (
          <P>No transport fee types yet. Add one in the Transport Fee Types tab first.</P>
        ) : (
          <>
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {feeTypes.map((type) => (
                <FormField key={type.id} label={`${type.name} (${type.frequency}) ₹`}>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Not charged"
                    value={amounts[type.id] ?? ''}
                    onChange={(e) => setAmount(type.id, e.target.value)}
                  />
                </FormField>
              ))}
            </Div>
            <Div type="row" justify="between" align="center" wrap gap="sm">
              <P size="xs">A new amount applies to bills created from now on.</P>
              <Button permission={PERMISSIONS.fees.create} size="sm" loading={isSavingFees} onClick={saveFees}>
                Save fees
              </Button>
            </Div>
          </>
        )}
      </Div>

      <Div type="col" gap="sm">
        <P color="default" weight="semibold">Students on this route ({riders.length})</P>
        {riders.length === 0 ? (
          <P>No students yet.</P>
        ) : (
          <Div className="overflow-hidden rounded-lg border border-border/60">
            {riders.map((rider) => (
              <Div
                key={rider.student_id}
                type="row"
                justify="between"
                align="center"
                gap="sm"
                className="border-b border-border/40 px-3 py-2 last:border-b-0"
              >
                <Div className="min-w-0">
                  <P color="default" weight="medium" className="truncate">{formatPersonName(rider)}</P>
                  <P size="xs">
                    {[
                      [rider.class_name, rider.section_name].filter(Boolean).join(' '),
                      rider.admission_number,
                      `since ${new Date(rider.start_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`,
                    ].join(' · ')}
                  </P>
                </Div>
                <Button permission={PERMISSIONS.fees.update} size="sm" variant="ghost" onClick={() => confirmRemove(rider)}>
                  Remove
                </Button>
              </Div>
            ))}
          </Div>
        )}
      </Div>

      <Div type="col" gap="sm">
        <P color="default" weight="semibold">Add students</P>
        <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Class">
            <ResponsiveSelect
              value={placement.selectedClassId}
              onChange={(e) => selectClass(e.target.value)}
              customPlaceholder="Select class"
              options={placement.classes.map((c) => ({ value: c.id, label: c.name }))}
            />
          </FormField>
          <FormField label="Section">
            <ResponsiveSelect
              value={placement.selectedSectionId}
              onChange={(e) => selectSection(e.target.value)}
              disabled={!placement.selectedClassId}
              customPlaceholder="All sections"
              options={placement.sections.map((s) => ({ value: s.id, label: s.name }))}
            />
          </FormField>
          <FormField label="Students">
            <MultiSelect
              value={selectedIds}
              onChange={setSelectedIds}
              options={available.map((s) => ({ value: s.id, label: `${formatPersonName(s)} [${s.admission_number}]` }))}
              placeholder={placement.selectedClassId ? `Select students (${available.length})` : 'Select class first'}
            />
          </FormField>
          <FormField label="Using transport from">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </FormField>
        </Div>
        <Div type="row" justify="between" align="center" wrap gap="sm">
          <P size="xs">Bills are created from this month on. A student on another route moves to this one.</P>
          <Button
            permission={PERMISSIONS.fees.update}
            size="sm"
            disabled={!selectedIds.length || !startDate}
            loading={isAssigning}
            onClick={assign}
          >
            Add {selectedIds.length || ''} student(s)
          </Button>
        </Div>
      </Div>
    </Div>
  );
}

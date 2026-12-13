"use client";

import {
  Button,
  CheckboxLabel,
  Div,
  EmptyState,
  FormField,
  H2,
  P,
  PageCol,
  PageHeader,
  ResponsiveSelect,
  Spinner,
} from "@/components/ui";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { formatPersonName } from "@/constants/person.constants";
import { PROMOTION_PAGE as PAGE } from "@/constants/promotions.constants";
import type { useAcademicClassSection } from "@/hooks/useAcademicClassSection";
import { usePromoteStudents } from "@/hooks/usePromoteStudents";
import { sessionOptions } from "@/lib/session-options";
import type { AcademicYear } from "@/types";

interface PlacementCardProps {
  title: string;
  years: AcademicYear[];
  placement: ReturnType<typeof useAcademicClassSection>;
  sectionPlaceholder: string;
}

function PlacementCard({ title, years, placement, sectionPlaceholder }: PlacementCardProps) {
  return (
    <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</H2>
      <FormField label={PAGE.fields.year}>
        <ResponsiveSelect
          value={placement.selectedAcademicYearId}
          onChange={(e) => placement.setSelectedAcademicYearId(e.target.value)}
          customPlaceholder={PAGE.placeholders.year}
          options={sessionOptions(years)}
        />
      </FormField>
      <Div type="grid" cols={2} gap="md">
        <FormField label={PAGE.fields.class}>
          <ResponsiveSelect
            value={placement.selectedClassId}
            onChange={(e) => placement.handleClassChange(e.target.value)}
            disabled={placement.isLoadingClasses}
            customPlaceholder={PAGE.placeholders.class}
            options={placement.classes.map((c) => ({ value: c.id, label: c.name }))}
          />
        </FormField>
        <FormField label={PAGE.fields.section}>
          <ResponsiveSelect
            value={placement.selectedSectionId}
            onChange={(e) => placement.handleSectionChange(e.target.value)}
            disabled={!placement.selectedClassId}
            customPlaceholder={sectionPlaceholder}
            options={placement.sections.map((s) => ({ value: s.id, label: s.name }))}
          />
        </FormField>
      </Div>
    </Div>
  );
}

export default function PromoteStudentsPage() {
  const {
    years,
    targetYears,
    from,
    to,
    students,
    selectedIds,
    toggleStudent,
    toggleAll,
    isLoadingStudents,
    isPromoting,
    canPromote,
    promote,
  } = usePromoteStudents();

  const setupHint =
    years.length > 0 && targetYears.length === 0
      ? PAGE.noTargetYear
      : to.selectedAcademicYearId && !to.isLoadingClasses && to.classes.length === 0
        ? PAGE.noTargetClasses
        : undefined;

  return (
    <PageCol>
      <PageHeader title={PAGE.title} subtitle={PAGE.subtitle} />

      <Div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PlacementCard
          title={PAGE.from}
          years={years}
          placement={from}
          sectionPlaceholder={PAGE.placeholders.allSections}
        />
        <PlacementCard
          title={PAGE.to}
          years={targetYears}
          placement={to}
          sectionPlaceholder={PAGE.placeholders.section}
        />
      </Div>

      {setupHint && <P className="text-amber-600 dark:text-amber-400">{setupHint}</P>}

      {!from.selectedClassId ? (
        <EmptyState title={PAGE.selectClassPrompt} />
      ) : isLoadingStudents ? (
        <Div type="row" justify="center" className="py-16">
          <Spinner />
        </Div>
      ) : students.length === 0 ? (
        <EmptyState title={PAGE.empty} />
      ) : (
        <Div type="col" gap="sm">
          <P color="muted">{PAGE.repeatHint}</P>
          <Div className="overflow-hidden rounded-xl border border-border bg-card">
            <Div type="row" justify="between" align="center" wrap gap="sm" className="border-b border-border px-4 py-3">
              <Div type="row" align="center" gap="sm">
                <input
                  type="checkbox"
                  id="select-all"
                  checked={selectedIds.length === students.length}
                  onChange={toggleAll}
                />
                <CheckboxLabel htmlFor="select-all">
                  {selectedIds.length} of {students.length} selected
                </CheckboxLabel>
              </Div>
              <Button
                permission={PERMISSIONS.students.update}
                disabled={!canPromote}
                loading={isPromoting}
                onClick={promote}
              >
                Promote {selectedIds.length} student(s)
              </Button>
            </Div>
            {students.map((student) => (
              <label
                key={student.id}
                className="flex cursor-pointer items-center gap-3 border-b border-border/50 px-4 py-3 last:border-b-0 hover:bg-muted/40"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(student.id)}
                  onChange={() => toggleStudent(student.id)}
                />
                <Div className="min-w-0 flex-1">
                  <P weight="medium" color="default" className="truncate">{formatPersonName(student)}</P>
                  <P size="xs" color="muted">
                    {[
                      student.section_name && `Section ${student.section_name}`,
                      student.roll_number && `Roll ${student.roll_number}`,
                      student.admission_number,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </P>
                </Div>
              </label>
            ))}
          </Div>
        </Div>
      )}
    </PageCol>
  );
}

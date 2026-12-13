'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { confirmAction } from '@/components/ui/confirm-dialog';
import { formatPersonName } from '@/constants/person.constants';
import { PROMOTION_BATCH_SIZE } from '@/constants/promotions.constants';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import { fetchAllPages } from '@/lib/api-gateway/fetch-all-pages';
import { errorMessage } from '@/lib/api-error';
import { PromotionsService } from '@/services/promotions.service';
import type { StudentListItem } from '@/types/students.types';
import { useAcademicClassSection } from './useAcademicClassSection';

const byRollNumber = (a: StudentListItem, b: StudentListItem) =>
  (a.roll_number ?? '').localeCompare(b.roll_number ?? '', undefined, { numeric: true }) ||
  formatPersonName(a).localeCompare(formatPersonName(b));

export function usePromoteStudents() {
  const from = useAcademicClassSection({ autoSelectCurrentYear: false });
  const to = useAcademicClassSection({ autoSelectCurrentYear: false });
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);

  const years = useMemo(
    () => [...from.years].sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [from.years],
  );
  const { selectedAcademicYearId: fromYearId, setSelectedAcademicYearId: setFromYearId } = from;
  const { selectedAcademicYearId: toYearId, setSelectedAcademicYearId: setToYearId } = to;
  const fromYear = years.find((y) => y.id === fromYearId);
  const targetYears = years.filter((y) => fromYear && y.start_date > fromYear.end_date);

  // Promotion runs either just before or just after the switch to the new year,
  // so start from the current year when a later one exists and from the previous one otherwise.
  useEffect(() => {
    if (fromYearId || !years.length) return;
    const current = years.findIndex((y) => y.is_current);
    const start = current === years.length - 1 ? current - 1 : current;
    setFromYearId(years[Math.max(start, 0)].id);
  }, [years, fromYearId, setFromYearId]);

  const nextYearId = targetYears[0]?.id ?? '';
  useEffect(() => {
    setToYearId(nextYearId);
  }, [nextYearId, setToYearId]);

  const { selectedClass: fromClass, selectedClassId: fromClassId, selectedSectionId: fromSectionId } = from;
  const { classes: toClasses, allSections: toSections, handleClassChange: setToClass, handleSectionChange: setToSection } = to;

  useEffect(() => {
    const sequence = fromClass?.class_sequence;
    const next = sequence
      ? toClasses
          .filter((c) => (c.class_sequence ?? 0) > sequence)
          .sort((a, b) => (a.class_sequence ?? 0) - (b.class_sequence ?? 0))[0]
      : undefined;
    setToClass(next?.id ?? '');
  }, [fromClass, toClasses, setToClass]);

  const fromSectionName = from.selectedSection?.name;
  useEffect(() => {
    const options = toSections.filter((s) => s.class_id === to.selectedClassId);
    const match = options.find((s) => s.name === fromSectionName) ?? (options.length === 1 ? options[0] : undefined);
    setToSection(match?.id ?? '');
  }, [toSections, to.selectedClassId, fromSectionName, setToSection]);

  const fetchStudents = useCallback(async () => {
    setSelectedIds([]);
    if (!fromYearId || !fromClassId) {
      setStudents([]);
      return;
    }
    setIsLoadingStudents(true);
    try {
      const items = await fetchAllPages<StudentListItem>(ENDPOINTS.student.list, {
        academic_year_id: fromYearId,
        class_id: fromClassId,
        ...(fromSectionId && { section_id: fromSectionId }),
        status: 'ACTIVE',
      });
      setStudents(items.sort(byRollNumber));
      setSelectedIds(items.map((s) => s.id));
    } catch (err) {
      setStudents([]);
      toast.error(errorMessage(err, 'Failed to load students'));
    } finally {
      setIsLoadingStudents(false);
    }
  }, [fromYearId, fromClassId, fromSectionId]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  function toggleStudent(id: string) {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  function toggleAll() {
    setSelectedIds((ids) => (ids.length === students.length ? [] : students.map((s) => s.id)));
  }

  const canPromote = selectedIds.length > 0 && !!toYearId && !!to.selectedClassId && !!to.selectedSectionId;

  async function promote() {
    const target = `${to.selectedClass?.name} ${to.selectedSection?.name}`;
    const confirmed = await confirmAction({
      title: `Promote ${selectedIds.length} student(s) to ${target}?`,
      description: `They move out of ${fromClass?.name} (${fromYear?.name}) and get new roll numbers. This cannot be undone in one step.`,
      confirmLabel: 'Promote',
    });
    if (!confirmed) return;
    setIsPromoting(true);
    try {
      let promoted = 0;
      let failed = 0;
      for (let start = 0; start < selectedIds.length; start += PROMOTION_BATCH_SIZE) {
        const result = await PromotionsService.promote({
          from_academic_year_id: fromYearId,
          to_academic_year_id: toYearId,
          promotions: selectedIds.slice(start, start + PROMOTION_BATCH_SIZE).map((student_id) => ({
            student_id,
            to_class_id: to.selectedClassId,
            to_section_id: to.selectedSectionId,
          })),
        });
        promoted += result.promoted;
        failed += result.failed;
      }
      if (promoted) toast.success(`${promoted} student(s) promoted to ${target}`);
      if (failed) toast.error(`${failed} student(s) could not be promoted — they already have a class in that year`);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to promote students'));
    } finally {
      setIsPromoting(false);
      await fetchStudents();
    }
  }

  return {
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
  };
}

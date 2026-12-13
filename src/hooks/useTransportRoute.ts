'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/api-error';
import { fetchAllPages } from '@/lib/api-gateway/fetch-all-pages';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import { transportRouteService, type FeeType, type RouteStudent } from '@/services/fees.service';
import type { StudentListItem } from '@/types/students.types';
import { useAcademicClassSection } from './useAcademicClassSection';

const today = () => new Date().toLocaleDateString('en-CA');

/** Fees and students of one transport route in one academic year. */
export function useTransportRoute(routeId: string, academicYearId: string) {
  const placement = useAcademicClassSection({ autoSelectCurrentYear: false });
  const { setSelectedAcademicYearId, selectedClassId, selectedSectionId } = placement;

  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [riders, setRiders] = useState<RouteStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingFees, setIsSavingFees] = useState(false);

  const [candidates, setCandidates] = useState<StudentListItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(today);
  const [isAssigning, setIsAssigning] = useState(false);

  const fetchRoute = useCallback(async () => {
    try {
      const [types, fees, students] = await Promise.all([
        fetchAllPages<FeeType>(ENDPOINTS.fees.types, { fee_category: 'Transport' }),
        transportRouteService.getFees(routeId, academicYearId),
        transportRouteService.listStudents(routeId, academicYearId),
      ]);
      setFeeTypes(types);
      setAmounts(Object.fromEntries(fees.data.filter((f) => f.is_enabled).map((f) => [f.fee_type_id, f.amount])));
      setRiders(students.data);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to load the route'));
    } finally {
      setIsLoading(false);
    }
  }, [routeId, academicYearId]);

  useEffect(() => {
    setSelectedAcademicYearId(academicYearId);
    fetchRoute();
  }, [academicYearId, fetchRoute, setSelectedAcademicYearId]);

  useEffect(() => {
    if (!selectedClassId) return;
    let cancelled = false;
    fetchAllPages<StudentListItem>(ENDPOINTS.student.list, {
      academic_year_id: academicYearId,
      class_id: selectedClassId,
      ...(selectedSectionId && { section_id: selectedSectionId }),
      status: 'ACTIVE',
    })
      .then((items) => !cancelled && setCandidates(items))
      .catch((err) => toast.error(errorMessage(err, 'Failed to load students')));
    return () => {
      cancelled = true;
    };
  }, [academicYearId, selectedClassId, selectedSectionId]);

  const riderIds = new Set(riders.map((r) => r.student_id));
  const available = selectedClassId ? candidates.filter((s) => !riderIds.has(s.id)) : [];

  async function saveFees() {
    setIsSavingFees(true);
    try {
      await transportRouteService.upsertFees(routeId, {
        academic_year_id: academicYearId,
        items: feeTypes.map((t) => {
          const amount = parseFloat(amounts[t.id]) || 0;
          return { fee_type_id: t.id, amount, is_enabled: amount > 0 };
        }),
      });
      toast.success('Route fees saved');
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to save route fees'));
    } finally {
      setIsSavingFees(false);
    }
  }

  function selectClass(classId: string) {
    setCandidates([]);
    setSelectedIds([]);
    placement.handleClassChange(classId);
  }

  function selectSection(sectionId: string) {
    setCandidates([]);
    setSelectedIds([]);
    placement.handleSectionChange(sectionId);
  }

  async function assign() {
    setIsAssigning(true);
    try {
      const { data } = await transportRouteService.assignStudents(routeId, {
        academic_year_id: academicYearId,
        student_ids: selectedIds,
        start_date: startDate,
      });
      toast.success(`${data.assigned} student(s) added, ${data.bills_created} transport bill(s) created`);
      setSelectedIds([]);
      await fetchRoute();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to add students'));
    } finally {
      setIsAssigning(false);
    }
  }

  async function removeRider(studentId: string) {
    try {
      const { data } = await transportRouteService.removeStudent(studentId, academicYearId);
      toast.success(`Removed from transport, ${data.bills_cancelled} unpaid bill(s) cancelled`);
      await fetchRoute();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to remove student'));
    }
  }

  return {
    isLoading,
    feeTypes,
    amounts,
    setAmount: (feeTypeId: string, amount: string) => setAmounts((a) => ({ ...a, [feeTypeId]: amount })),
    saveFees,
    isSavingFees,
    riders,
    removeRider,
    placement,
    selectClass,
    selectSection,
    available,
    selectedIds,
    setSelectedIds,
    startDate,
    setStartDate,
    assign,
    isAssigning,
  };
}

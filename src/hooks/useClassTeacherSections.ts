'use client';

import { useEffect, useMemo, useState } from 'react';
import { ClassesService, SectionsService } from '@/services/classes.service';
import { formatPersonName } from '@/constants';
import type { Class, Section, Staff } from '@/types';

const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

async function fetchClassSections() {
  const [classesRes, sectionsRes] = await Promise.all([ClassesService.list(), SectionsService.list()]);
  return { classes: classesRes.items, sections: sectionsRes.items };
}

/** Sections of the current academic year that a staff member is class teacher of. */
export function useClassTeacherSections(staffId: string | undefined, staffMembers: Staff[]) {
  const [{ classes, sections }, setData] = useState<{ classes: Class[]; sections: Section[] }>({
    classes: [],
    sections: [],
  });
  const [editedIds, setEditedIds] = useState<string[] | null>(null);

  useEffect(() => {
    fetchClassSections()
      .then(setData)
      .catch(() => {
        // non-critical — the class teacher picker just won't have options
      });
  }, []);

  const rows = useMemo(
    () =>
      classes.flatMap((cls) =>
        sections
          .filter((s) => s.class_id === cls.id)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((s) => ({ id: s.id, label: `${cls.name} ${s.name}`, teacherId: s.class_teacher_id ?? null })),
      ),
    [classes, sections],
  );

  const assigned = rows.filter((r) => !!staffId && r.teacherId === staffId);
  const assignedIds = assigned.map((r) => r.id);
  const selectedIds = editedIds ?? assignedIds;

  const options = rows.map((r) => {
    const otherTeacher =
      r.teacherId && r.teacherId !== staffId ? staffMembers.find((m) => m.id === r.teacherId) : undefined;
    return {
      value: r.id,
      label: otherTeacher ? `${r.label} (now: ${formatPersonName(otherTeacher)})` : r.label,
    };
  });

  async function save(targetStaffId: string) {
    if (sameIds(selectedIds, assignedIds)) return;
    await Promise.all([
      ...selectedIds
        .filter((id) => !assignedIds.includes(id))
        .map((id) => SectionsService.update(id, { class_teacher_id: targetStaffId })),
      ...assignedIds
        .filter((id) => !selectedIds.includes(id))
        .map((id) => SectionsService.update(id, { class_teacher_id: null })),
    ]);
    setData(await fetchClassSections());
    setEditedIds(null);
  }

  return {
    options,
    selectedIds,
    onChange: setEditedIds,
    reset: () => setEditedIds(null),
    save,
    assignedLabel: assigned.map((r) => r.label).join(', ') || undefined,
  };
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ClassesService, SectionsService } from '@/services/classes.service';
import { AcademicYearsService } from '@/services/academic-years.service';
import { StaffService, type StaffOption } from '@/services/staff.service';
import { ALL_SECTION_NAMES, ROUTES } from '@/constants';
import type { AcademicYear, Section } from '@/types';
import { errorMessage } from '@/lib/api-error';

const optionalPositiveInt = z.preprocess(
  (v) => (v === '' || v == null ? undefined : Number(v)),
  z.number().int().min(1).optional(),
);

const editClassSchema = z.object({
  academic_year_id: z.string().min(1, 'Academic year is required'),
  name: z.string().min(1, 'Name is required').max(50),
  class_type: z.string().max(50).optional(),
  class_sequence: optionalPositiveInt,
  no_of_sessions: optionalPositiveInt,
  class_code: z.string().max(50).optional(),
  sections: z.array(z.string()),
  description: z.string().max(255).optional(),
  is_active: z.boolean(),
});

export type EditClassFormValues = z.infer<typeof editClassSchema>;

export interface SectionSetup {
  teacherId: string;
  room: string;
  /** Blank means the section has no limit. */
  capacity: string;
}

const NEW_SECTION: SectionSetup = { teacherId: '', room: '', capacity: '40' };

const toSetup = (section: Section): SectionSetup => ({
  teacherId: section.class_teacher_id ?? '',
  room: section.room_number ?? '',
  capacity: section.max_strength ? String(section.max_strength) : '',
});

const toPayload = ({ teacherId, room, capacity }: SectionSetup) => ({
  class_teacher_id: teacherId || null,
  room_number: room.trim() || null,
  max_strength: Number(capacity) || null,
});

const isSameSetup = (a: SectionSetup, b: SectionSetup) =>
  a.teacherId === b.teacherId && a.room.trim() === b.room.trim() && a.capacity === b.capacity;

export function useEditClass(classId: string) {
  const router = useRouter();
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [existingSections, setExistingSections] = useState<Section[]>([]);
  const [teachers, setTeachers] = useState<StaffOption[]>([]);
  const [setupBySection, setSetupBySection] = useState<Record<string, SectionSetup>>({});
  const [isLoadingData, setIsLoadingData] = useState(true);

  const form = useForm<EditClassFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(editClassSchema) as any,
    defaultValues: { sections: [], is_active: true },
  });

  const loadData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [cls, sectionsRes, yearsRes] = await Promise.all([
        ClassesService.getById(classId),
        SectionsService.list({ class_id: classId }),
        AcademicYearsService.list({ limit: 100 }),
      ]);
      setYears(yearsRes.items);
      setExistingSections(sectionsRes.items);
      setSetupBySection(Object.fromEntries(sectionsRes.items.map((s) => [s.name, toSetup(s)])));
      form.reset({
        name: cls.name,
        academic_year_id: cls.academic_year_id,
        class_type: cls.class_type ?? '',
        class_sequence: cls.class_sequence ?? undefined,
        no_of_sessions: cls.no_of_sessions ?? undefined,
        class_code: cls.class_code ?? '',
        sections: sectionsRes.items.map((s) => s.name),
        description: cls.description ?? '',
        is_active: cls.is_active,
      });
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to load class'));
      router.push(ROUTES.classes);
    } finally {
      setIsLoadingData(false);
    }
  }, [classId, form, router]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    StaffService.listActiveTeachers()
      .then(setTeachers)
      .catch((err) => toast.error(errorMessage(err, 'Failed to load teachers')));
  }, []);

  function getSectionSetup(section: string): SectionSetup {
    return setupBySection[section] ?? NEW_SECTION;
  }

  function changeSectionSetup(section: string, change: Partial<SectionSetup>) {
    setSetupBySection((current) => ({
      ...current,
      [section]: { ...(current[section] ?? NEW_SECTION), ...change },
    }));
  }

  function toggleSection(name: string) {
    const current = form.getValues('sections') ?? [];
    if (current.includes(name)) {
      form.setValue('sections', current.filter((s) => s !== name), { shouldValidate: true });
    } else {
      form.setValue('sections', [...current, name], { shouldValidate: true });
    }
  }

  function setSections(names: string[]) {
    form.setValue('sections', names, { shouldValidate: true, shouldDirty: true });
  }

  function toggleIsActive() {
    form.setValue('is_active', !form.getValues('is_active'));
  }

  async function updateClass(values: EditClassFormValues) {
    try {
      await ClassesService.update(classId, {
        name: values.name,
        academic_year_id: values.academic_year_id,
        class_type: values.class_type || undefined,
        class_sequence: values.class_sequence,
        no_of_sessions: values.no_of_sessions,
        class_code: values.class_code || undefined,
        default_sections: values.sections.join(''),
        description: values.description || undefined,
        is_active: values.is_active,
      });

      const existingNames = existingSections.map((s) => s.name);
      const toAdd = values.sections.filter((n) => !existingNames.includes(n));
      const toRemove = existingSections.filter((s) => !values.sections.includes(s.name));

      const toUpdate = existingSections.filter(
        (s) => values.sections.includes(s.name) && !isSameSetup(getSectionSetup(s.name), toSetup(s)),
      );

      await Promise.all([
        ...toAdd.map((name) =>
          SectionsService.create({ name, class_id: classId, ...toPayload(getSectionSetup(name)) }),
        ),
        ...toUpdate.map((s) => SectionsService.update(s.id, toPayload(getSectionSetup(s.name)))),
        ...toRemove.map((s) => SectionsService.remove(s.id)),
      ]);

      toast.success('Class updated');
      router.push(ROUTES.classes);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update class');
    }
  }

  function handleBack() {
    router.push(ROUTES.classes);
  }

  return {
    form,
    years,
    isLoadingData,
    isSubmitting: form.formState.isSubmitting,
    allSectionNames: ALL_SECTION_NAMES,
    watchedSections: form.watch('sections') ?? [],
    handleSubmit: form.handleSubmit(updateClass),
    toggleSection,
    setSections,
    toggleIsActive,
    teachers,
    getSectionSetup,
    changeSectionSetup,
    handleBack,
  };
}

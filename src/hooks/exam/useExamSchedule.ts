"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ExamScheduleService } from "@/services/exam.service";
import { SubjectsService } from "@/services/subjects.service";
import type { ExamSchedule, ScheduleFilters } from "@/types/exam.types";
import type { PaginationMeta } from "@/types";
import { SCHEDULE_PAGE, EXAM_ROUTES } from "@/constants/exam.constants";
import { errorMessage } from '@/lib/api-error';

// ── Schema ────────────────────────────────────────────────────────────────────

const timeRegex = /^\d{2}:\d{2}(:\d{2})?$/;

const checkTimesAndMarks = (
  value: { start_time: string; end_time: string; exam_marks: number; passing_marks: number },
  ctx: z.RefinementCtx,
) => {
  if (value.start_time && value.end_time && value.end_time <= value.start_time) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["end_time"], message: "End time must be after start time" });
  }
  if (value.passing_marks > value.exam_marks) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passing_marks"], message: "Passing marks cannot be more than max marks" });
  }
};

const subScheduleSchema = z.object({
  subject_type: z.enum([
    "MAIN_EXAM",
    "SECONDARY_EXAM",
    "PRACTICAL_EXAM",
    "ORAL_EXAM",
  ] as const),
  subject_name: z.string().min(1, "Required"),
  exam_date: z.string().min(1, "Required"),
  start_time: z.string().regex(timeRegex, "HH:mm format"),
  end_time: z.string().regex(timeRegex, "HH:mm format"),
  exam_marks: z.coerce.number().int().min(0),
  passing_marks: z.coerce.number().int().min(0),
  exam_invigilator_id: z.string().optional(),
  hall_detail_id: z.string().optional(),
}).superRefine(checkTimesAndMarks);

const scheduleItemSchema = z.object({
  subject_id: z.string().uuid("Select a subject"),
  subject_name: z.string().min(1, "Required"),
  subject_type: z
    .enum([
      "MAIN_EXAM",
      "SECONDARY_EXAM",
      "PRACTICAL_EXAM",
      "ORAL_EXAM",
    ] as const)
    .optional(),
  exam_date: z.string().min(1, "Required"),
  start_time: z.string().regex(timeRegex, "HH:mm format"),
  end_time: z.string().regex(timeRegex, "HH:mm format"),
  exam_marks: z.coerce.number().int().min(0),
  passing_marks: z.coerce.number().int().min(0),
  exam_invigilator_id: z.string().optional(),
  hall_detail_id: z.string().optional(),
  sub_subject_enabled: z.boolean().optional(),
  sub_schedules: z.array(subScheduleSchema).optional(),
}).superRefine(checkTimesAndMarks);

export const scheduleFormSchema = z.object({
  exam_id: z.string().uuid("Select an exam"),
  academic_year_id: z.string().uuid("Required"),
  class_ids: z.array(z.string().uuid()).min(1, "Select at least one class"),
  schedules: z.array(scheduleItemSchema).min(1, "Add at least one subject"),
});

export type ScheduleFormValues = z.infer<typeof scheduleFormSchema>;

export type ScheduleFormInput = z.input<typeof scheduleFormSchema>;

export type BulkScheduleField = "exam_date" | "start_time" | "end_time" | "exam_marks" | "passing_marks";

const defaultScheduleItem = {
  subject_id: "",
  subject_name: "",
  subject_type: "MAIN_EXAM" as const,
  exam_date: "",
  start_time: "",
  end_time: "",
  exam_marks: 100,
  passing_marks: 35,
  exam_invigilator_id: "",
  hall_detail_id: "",
  sub_subject_enabled: false,
  sub_schedules: [],
};

// ── List Hook ─────────────────────────────────────────────────────────────────

export function useExamSchedules(initialFilters: ScheduleFilters = {}) {
  const [schedules, setSchedules] = useState<ExamSchedule[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<ScheduleFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);

  // Callers commonly re-derive the filters object from external state (e.g.
  // `useExamSchedules(examId ? { exam_id: examId } : {})`) expecting the
  // list to refetch when that state changes. Since useState's initializer
  // only runs once, that re-derived object is otherwise ignored after mount
  // (this was the cause of the schedule filter dropdown showing every
  // exam's schedules instead of just the selected one) — sync it in
  // whenever its content actually changes.
  const initialFiltersKey = JSON.stringify(initialFilters);
  const hasMounted = useRef(false);
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    setFilters(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiltersKey]);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await ExamScheduleService.list(filters);
      setSchedules(result.items);
      setPagination(result.pagination);
    } catch {
      toast.error(SCHEDULE_PAGE.toasts.fetchError);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  function updateFilters(next: Partial<ScheduleFilters>) {
    setFilters((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }

  const remove = useCallback(async (id: string) => {
    try {
      await ExamScheduleService.remove(id);
      toast.success(SCHEDULE_PAGE.toasts.deleteSuccess);
      await fetch();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  }, [fetch]);

  return {
    schedules,
    pagination,
    filters,
    isLoading,
    updateFilters,
    remove,
    refetch: fetch,
  };
}

// ── Bulk Create Hook ──────────────────────────────────────────────────────────

export function useExamScheduleForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ScheduleFormInput, unknown, ScheduleFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      exam_id: "",
      academic_year_id: "",
      class_ids: [],
      schedules: [defaultScheduleItem],
    },
  });

  const schedulesField = useFieldArray({
    control: form.control,
    name: "schedules",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...values,
        schedules: values.schedules.map((s) => ({
          ...s,
          exam_invigilator_id: s.exam_invigilator_id || undefined,
          hall_detail_id: s.hall_detail_id || undefined,
          sub_schedules: s.sub_schedules?.map((sub) => ({
            ...sub,
            exam_invigilator_id: sub.exam_invigilator_id || undefined,
            hall_detail_id: sub.hall_detail_id || undefined,
          })),
        })),
      };
      await ExamScheduleService.bulkCreateMultiClass(payload);
      toast.success(SCHEDULE_PAGE.toasts.createSuccess);
      router.push(EXAM_ROUTES.schedule.list);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  });

  function addScheduleRow() {
    schedulesField.append({ ...defaultScheduleItem });
  }

  function removeScheduleRow(index: number) {
    schedulesField.remove(index);
  }

  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);

  async function loadAllSubjects() {
    setIsLoadingSubjects(true);
    try {
      const subjects = await SubjectsService.listAll();
      const rows = subjects.map((s) => ({
        ...defaultScheduleItem,
        subject_id: s.id,
        subject_name: s.name,
      }));
      if (rows.length === 0) {
        toast.error("No subjects found");
        return 0;
      }
      schedulesField.replace(rows);
      toast.success(`${rows.length} subjects loaded`);
      return rows.length;
    } catch (err) {
      toast.error(errorMessage(err, "Failed to load subjects"));
      return 0;
    } finally {
      setIsLoadingSubjects(false);
    }
  }

  function applyToAll(field: BulkScheduleField, value: string | number) {
    schedulesField.fields.forEach((_, i) => {
      form.setValue(`schedules.${i}.${field}`, value);
    });
  }

  return {
    form,
    schedulesField,
    isSubmitting,
    isLoadingSubjects,
    onSubmit,
    addScheduleRow,
    removeScheduleRow,
    loadAllSubjects,
    applyToAll,
    defaultScheduleItem,
  };
}

// ── View / Edit single schedule ───────────────────────────────────────────────

const singleScheduleSchema = z.object({
  subject_name: z.string().min(1, "Required"),
  subject_type: z.enum(["MAIN_EXAM", "SECONDARY_EXAM", "PRACTICAL_EXAM", "ORAL_EXAM"] as const).optional(),
  exam_date: z.string().min(1, "Required"),
  start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "HH:mm format"),
  end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "HH:mm format"),
  exam_marks: z.coerce.number().int().min(0),
  passing_marks: z.coerce.number().int().min(0),
  hall_detail_id: z.string().optional(),
  sub_subject_enabled: z.boolean().optional(),
}).superRefine(checkTimesAndMarks);

export type SingleScheduleInput = z.input<typeof singleScheduleSchema>;
export type SingleScheduleValues = z.infer<typeof singleScheduleSchema>;

export function useExamScheduleEdit(id: string | null) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [schedule, setSchedule] = useState<ExamSchedule | null>(null);
  const [subSchedules, setSubSchedules] = useState<ExamSchedule[]>([]);

  const form = useForm<SingleScheduleInput, unknown, SingleScheduleValues>({
    mode: 'onTouched',
    resolver: zodResolver(singleScheduleSchema),
    defaultValues: {
      subject_name: "",
      subject_type: "MAIN_EXAM",
      exam_date: "",
      start_time: "",
      end_time: "",
      exam_marks: 100,
      passing_marks: 35,
      hall_detail_id: "",
      sub_subject_enabled: false,
    },
  });

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    ExamScheduleService.getById(id)
      .then(({ schedule: s, subSchedules: subs }) => {
        setSchedule(s);
        setSubSchedules(subs);
        form.reset({
          subject_name: s.subject_name,
          subject_type: s.subject_type,
          exam_date: s.exam_date,
          start_time: s.start_time?.slice(0, 5) ?? "",
          end_time: s.end_time?.slice(0, 5) ?? "",
          exam_marks: s.exam_marks,
          passing_marks: s.passing_marks,
          hall_detail_id: s.hall_detail_id ?? "",
          sub_subject_enabled: s.sub_subject_enabled,
        });
      })
      .catch(() => toast.error(SCHEDULE_PAGE.toasts.fetchError))
      .finally(() => setIsLoading(false));
  }, [id, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await ExamScheduleService.update(id, {
        ...values,
        hall_detail_id: values.hall_detail_id || undefined,
      });
      toast.success(SCHEDULE_PAGE.toasts.updateSuccess);
      router.push(EXAM_ROUTES.schedule.list);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  });

  return { form, schedule, subSchedules, isLoading, isSubmitting, onSubmit };
}

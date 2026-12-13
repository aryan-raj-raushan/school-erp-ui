"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api-error";
import { ExamTemplateService } from "@/services/exam.service";
import type { ExamTemplate } from "@/types/exam.types";

const schema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(150),
    exam_term: z.enum(["TERM1", "TERM2", "TERM3", "ANNUAL"]),
    default_exam_marks: z.number({ error: "Enter the maximum marks" }).int().min(1, "Must be at least 1"),
    default_passing_marks: z.number({ error: "Enter the passing marks" }).int().min(0, "Cannot be negative"),
    default_duration_minutes: z.number({ error: "Enter the duration" }).int().min(15, "At least 15 minutes").max(600),
  })
  .refine((values) => values.default_passing_marks <= values.default_exam_marks, {
    path: ["default_passing_marks"],
    message: "Cannot be more than the maximum marks",
  });

export type ExamTemplateFormValues = z.infer<typeof schema>;

const NEW_TEMPLATE: ExamTemplateFormValues = {
  name: "",
  exam_term: "TERM1",
  default_exam_marks: 100,
  default_passing_marks: 35,
  default_duration_minutes: 180,
};

export function useExamTemplates() {
  const [templates, setTemplates] = useState<ExamTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState<ExamTemplate | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const form = useForm<ExamTemplateFormValues>({
    mode: "onTouched",
    resolver: zodResolver(schema),
    defaultValues: NEW_TEMPLATE,
  });

  const fetchTemplates = useCallback(async () => {
    try {
      setTemplates(await ExamTemplateService.list());
    } catch (err) {
      toast.error(errorMessage(err, "Failed to load templates"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  function openForm(template: ExamTemplate | null) {
    setEditing(template);
    form.reset(
      template
        ? {
            name: template.name,
            exam_term: template.exam_term,
            default_exam_marks: template.default_exam_marks,
            default_passing_marks: template.default_passing_marks,
            default_duration_minutes: template.default_duration_minutes,
          }
        : NEW_TEMPLATE,
    );
    setIsFormOpen(true);
  }

  async function save(values: ExamTemplateFormValues) {
    try {
      if (editing) await ExamTemplateService.update(editing.id, values);
      else await ExamTemplateService.create(values);
      toast.success(editing ? "Template updated" : "Template created");
      setIsFormOpen(false);
      await fetchTemplates();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the template"));
    }
  }

  async function remove(id: string) {
    try {
      await ExamTemplateService.remove(id);
      toast.success("Template deleted");
      await fetchTemplates();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the template"));
    }
  }

  return {
    templates,
    isLoading,
    editing,
    isFormOpen,
    form,
    openForm,
    closeForm: () => setIsFormOpen(false),
    submit: form.handleSubmit(save),
    remove,
  };
}

"use client";

import { useMemo } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  type ColumnDef,
  DataTable,
  Div,
  FormField,
  Input,
  PageCol,
  PageHeader,
  ModalFooter,
  ResponsiveModalContainer,
  ResponsiveSelect,
  RowActions,
} from "@/components/ui";
import { EXAM_TERM_OPTIONS } from "@/constants/exam.constants";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { useExamTemplates } from "@/hooks/exam/useExamTemplates";
import type { ExamTemplate } from "@/types/exam.types";

const termLabel = (term: string) => EXAM_TERM_OPTIONS.find((o) => o.value === term)?.label ?? term;

export default function ExamTemplatesPage() {
  const { templates, isLoading, editing, isFormOpen, form, openForm, closeForm, submit, remove } = useExamTemplates();
  const { errors, isSubmitting } = form.formState;

  const columns = useMemo<ColumnDef<ExamTemplate>[]>(
    () => [
      { accessorKey: "name", header: "Template", meta: { primary: true } },
      {
        accessorKey: "exam_term",
        header: "Term",
        cell: ({ row }) => <Badge variant="info">{termLabel(row.original.exam_term)}</Badge>,
      },
      { accessorKey: "default_exam_marks", header: "Max Marks" },
      { accessorKey: "default_passing_marks", header: "Passing Marks" },
      {
        accessorKey: "default_duration_minutes",
        header: "Duration",
        cell: ({ row }) => `${row.original.default_duration_minutes} min`,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <RowActions
            actions={[
              {
                label: "Edit",
                permission: PERMISSIONS.exams.update,
                icon: <Pencil size={14} />,
                onClick: () => openForm(row.original),
              },
              {
                label: "Delete",
                permission: PERMISSIONS.exams.delete,
                icon: <Trash2 size={14} />,
                variant: "destructive",
                confirm: {
                  title: "Delete template?",
                  description: `"${row.original.name}" will no longer be offered for new exams. Existing exams are not affected.`,
                  confirmLabel: "Delete",
                },
                onClick: () => remove(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [openForm, remove],
  );

  return (
    <PageCol>
      <PageHeader
        title="Exam Templates"
        subtitle="Save marks and duration once, then pick the template when creating an exam"
        actions={[
          {
            label: "Add Template",
            permission: PERMISSIONS.exams.update,
            icon: <Plus size={14} />,
            onClick: () => openForm(null),
          },
        ]}
      />

      <DataTable columns={columns} data={templates} isLoading={isLoading} emptyText="No templates yet" />

      <ResponsiveModalContainer isOpen={isFormOpen} onClose={closeForm} title={editing ? "Edit Template" : "Add Template"}>
        <form onSubmit={submit} noValidate>
          <Div type="col" gap="md" className="px-4 py-4">
            <FormField label="Template Name" required error={errors.name?.message}>
              <Input placeholder="e.g. Unit Test" maxLength={150} {...form.register("name")} />
            </FormField>
            <FormField label="Term" required>
              <ResponsiveSelect
                value={form.watch("exam_term")}
                onChange={(e) => form.setValue("exam_term", e.target.value as ExamTemplate["exam_term"])}
                options={EXAM_TERM_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              />
            </FormField>
            <Div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Max Marks" required error={errors.default_exam_marks?.message}>
                <Input type="number" min={1} {...form.register("default_exam_marks", { valueAsNumber: true })} />
              </FormField>
              <FormField label="Passing Marks" required error={errors.default_passing_marks?.message}>
                <Input type="number" min={0} {...form.register("default_passing_marks", { valueAsNumber: true })} />
              </FormField>
              <FormField label="Duration (minutes)" required error={errors.default_duration_minutes?.message}>
                <Input type="number" min={15} step={5} {...form.register("default_duration_minutes", { valueAsNumber: true })} />
              </FormField>
            </Div>
          </Div>
          <ModalFooter>
            <Button type="button" variant="outline" onClick={closeForm}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>Save</Button>
          </ModalFooter>
        </form>
      </ResponsiveModalContainer>
    </PageCol>
  );
}

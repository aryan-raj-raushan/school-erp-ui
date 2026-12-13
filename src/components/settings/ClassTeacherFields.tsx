"use client";

import { Div, FormField, MobileSelectField, ResponsiveSelect } from "@/components/ui";
import { CLASSES_PAGE } from "@/constants";
import { useIsMobile } from "@/hooks/use-mobile";
import type { StaffOption } from "@/services/staff.service";

interface ClassTeacherFieldsProps {
  sections: ReadonlyArray<string>;
  teachers: ReadonlyArray<StaffOption>;
  teacherBySection: Readonly<Record<string, string>>;
  onChange: (section: string, teacherId: string) => void;
}

export function ClassTeacherFields({ sections, teachers, teacherBySection, onChange }: ClassTeacherFieldsProps) {
  const isMobile = useIsMobile();
  const teacherOptions = teachers.map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name ?? ""}`.trim() }));

  const fields = [...sections].sort().map((section) => {
    const value = teacherBySection[section] ?? "";
    // An assigned teacher who has since been deactivated is missing from the list; keep the assignment visible.
    const isUnlisted = !!value && !teacherOptions.some((o) => o.value === value);
    return {
      section,
      value,
      label: `${CLASSES_PAGE.form.classTeacher} (${section})`,
      options: isUnlisted
        ? [{ value, label: CLASSES_PAGE.form.unlistedTeacher }, ...teacherOptions]
        : teacherOptions,
    };
  });

  if (!fields.length) return null;

  if (isMobile) {
    return (
      <>
        {fields.map(({ section, value, label, options }) => (
          <MobileSelectField
            key={section}
            label={label}
            value={value}
            onChange={(teacherId) => onChange(section, teacherId)}
            options={[{ value: "", label: CLASSES_PAGE.placeholders.classTeacher }, ...options]}
          />
        ))}
      </>
    );
  }

  return (
    <Div type="grid" cols={2} gap="md">
      {fields.map(({ section, value, label, options }) => (
        <FormField key={section} label={label}>
          <ResponsiveSelect
            value={value}
            onChange={(e) => onChange(section, e.target.value)}
            customPlaceholder={CLASSES_PAGE.placeholders.classTeacher}
            options={options}
          />
        </FormField>
      ))}
    </Div>
  );
}

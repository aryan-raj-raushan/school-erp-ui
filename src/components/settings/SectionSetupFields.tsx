"use client";

import { Div, FieldRow, FormField, Input, MobileSelectField, MobileTextField, P, ResponsiveSelect } from "@/components/ui";
import { CLASSES_PAGE } from "@/constants";
import { useIsMobile } from "@/hooks/use-mobile";
import type { SectionSetup } from "@/hooks/useEditClass";
import type { StaffOption } from "@/services/staff.service";

interface SectionSetupFieldsProps {
  sections: ReadonlyArray<string>;
  teachers: ReadonlyArray<StaffOption>;
  getSetup: (section: string) => SectionSetup;
  onChange: (section: string, change: Partial<SectionSetup>) => void;
}

const { form: LABELS, placeholders: PLACEHOLDERS } = CLASSES_PAGE;

export function SectionSetupFields({ sections, teachers, getSetup, onChange }: SectionSetupFieldsProps) {
  const isMobile = useIsMobile();
  const teacherOptions = teachers.map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name ?? ""}`.trim() }));

  return [...sections].sort().map((section) => {
    const { teacherId, room, capacity } = getSetup(section);
    // An assigned teacher who has since been deactivated is missing from the list; keep the assignment visible.
    const isUnlisted = !!teacherId && !teacherOptions.some((o) => o.value === teacherId);
    const options = isUnlisted
      ? [{ value: teacherId, label: LABELS.unlistedTeacher }, ...teacherOptions]
      : teacherOptions;
    const roomInput = {
      value: room,
      maxLength: 20,
      placeholder: PLACEHOLDERS.room,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(section, { room: e.target.value }),
    };
    const capacityInput = {
      value: capacity,
      inputMode: "numeric" as const,
      placeholder: PLACEHOLDERS.capacity,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onChange(section, { capacity: e.target.value.replace(/\D/g, "").slice(0, 4) }),
    };

    if (isMobile) {
      return (
        <Div key={section} type="col" gap="sm">
          <MobileSelectField
            label={`${LABELS.classTeacher} (${section})`}
            value={teacherId}
            onChange={(value) => onChange(section, { teacherId: value })}
            options={[{ value: "", label: PLACEHOLDERS.classTeacher }, ...options]}
          />
          <FieldRow>
            <MobileTextField label={`${LABELS.capacity} (${section})`} {...capacityInput} />
            <MobileTextField label={`${LABELS.room} (${section})`} {...roomInput} />
          </FieldRow>
        </Div>
      );
    }

    return (
      <Div key={section} type="col" gap="sm" className="rounded-lg border border-border p-4">
        <P weight="medium">Section {section}</P>
        <Div type="grid" cols={3} gap="md">
          <FormField label={LABELS.classTeacher}>
            <ResponsiveSelect
              value={teacherId}
              onChange={(e) => onChange(section, { teacherId: e.target.value })}
              customPlaceholder={PLACEHOLDERS.classTeacher}
              options={options}
            />
          </FormField>
          <FormField label={LABELS.capacity}>
            <Input {...capacityInput} />
          </FormField>
          <FormField label={LABELS.room}>
            <Input {...roomInput} />
          </FormField>
        </Div>
      </Div>
    );
  });
}

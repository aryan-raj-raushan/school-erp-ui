"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Building2, GraduationCap, MapPin, UserRound } from "lucide-react";
import {
  FieldRow,
  FormGroup,
  MobileSelectField,
  MobileTextField,
  MultiStepForm,
  PhotoHero,
  StepHeader,
  StepPanel,
  stripUrlProtocol,
  withUrlProtocol,
} from "@/components/ui";
import { useStepper } from "@/hooks/useStepper";
import type { UpdateSchoolProfilePayload } from "@/services/school-profile.service";
import type { SchoolProfileErrors, SchoolProfileField } from "@/hooks/useSchoolProfile";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { SALUTATION_OPTIONS } from "@/constants/person.constants";
import {
  BOARD_TYPE_OPTIONS,
  MARKING_SYSTEM_OPTIONS,
  TIMEZONE_OPTIONS,
} from "@/constants/school-profile.constants";
import { errorMessage } from '@/lib/api-error';

const STEPS = [
  { id: "basics", label: "School" },
  { id: "academic", label: "Academic" },
  { id: "contact", label: "Contact" },
  { id: "principal", label: "Principal" },
] as const;

export interface SchoolProfileMobileFormProps {
  schoolCode: string;
  form: UpdateSchoolProfilePayload;
  errors: SchoolProfileErrors;
  updateField: <K extends keyof UpdateSchoolProfilePayload>(
    key: K,
    value: UpdateSchoolProfilePayload[K],
  ) => void;
  touchField: (key: SchoolProfileField) => void;
  updatePincode: (value: string) => void;
  isLookingUpPincode: boolean;
  pincodeLookupError?: string;
  isSaving: boolean;
  onSave: () => Promise<unknown> | unknown;
  uploadLogo: (file: File) => Promise<void>;
}

export function SchoolProfileMobileForm({
  schoolCode,
  form,
  errors,
  updateField,
  touchField,
  updatePincode,
  isLookingUpPincode,
  pincodeLookupError,
  isSaving,
  onSave,
  uploadLogo,
}: SchoolProfileMobileFormProps) {
  const [isUploading, setIsUploading] = useState(false);
  const stepper = useStepper(STEPS);

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIsUploading(true);
    try {
      await uploadLogo(file);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to upload logo"));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <MultiStepForm
      title="School profile"
      steps={stepper.progress}
      activeId={stepper.activeId}
      onSelectStep={stepper.goTo}
      isFirst={stepper.isFirst}
      isLast={stepper.isLast}
      onBack={stepper.back}
      onNext={stepper.next}
      onSubmit={onSave}
      submitLabel="Save profile"
      isSubmitting={isSaving}
      permission={PERMISSIONS.schoolSettings.update}
      quickSave
    >
      <StepPanel id="basics">
        <StepHeader
          icon={<Building2 size={22} />}
          title="About the school"
          description="Name, identity and logo."
        />
        <PhotoHero
          url={form.logo_url || null}
          name={form.name ?? ""}
          isUploading={isUploading}
          onFileChange={handleLogoChange}
        />
        <FormGroup>
          <MobileTextField
            label="School name"
            autoCapitalize="words"
            required
            placeholder="Delhi Public School"
            value={form.name ?? ""}
            error={errors.name}
            onChange={(e) => updateField("name", e.target.value)}
            onBlur={() => touchField("name")}
          />
          <FieldRow>
            <MobileTextField
              label="School code"
              value={schoolCode}
              disabled
              readOnly
            />
            <MobileTextField
              label="Established"
              type="number"
              inputMode="numeric"
              placeholder="1995"
              value={form.established_year ?? ""}
              error={errors.established_year}
              onBlur={() => touchField("established_year")}
              onChange={(e) =>
                updateField(
                  "established_year",
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
            />
          </FieldRow>
          <MobileTextField
            label="UDISE code"
            placeholder="27050101101"
            inputMode="numeric"
            maxLength={11}
            value={form.udise_code ?? ""}
            error={errors.udise_code}
            onChange={(e) => updateField("udise_code", e.target.value)}
            onBlur={() => touchField("udise_code")}
          />
          <MobileTextField
            label="Affiliation number"
            placeholder="530/2022"
            value={form.affiliation_number ?? ""}
            onChange={(e) => updateField("affiliation_number", e.target.value)}
          />
        </FormGroup>
      </StepPanel>

      <StepPanel id="academic">
        <StepHeader
          icon={<GraduationCap size={22} />}
          title="Academic setup"
          description="Board, marking and time zone."
        />
        <FormGroup>
          <MobileSelectField
            label="Board type"
            placeholder="Select board"
            value={form.board_type ?? ""}
            onChange={(value) => updateField("board_type", value)}
            options={BOARD_TYPE_OPTIONS}
          />
          <MobileSelectField
            label="Marking system"
            placeholder="Select system"
            value={form.marking_system ?? ""}
            onChange={(value) => updateField("marking_system", value)}
            options={MARKING_SYSTEM_OPTIONS}
          />
          <MobileSelectField
            label="Timezone"
            value={form.timezone ?? "Asia/Kolkata"}
            onChange={(value) => updateField("timezone", value)}
            options={TIMEZONE_OPTIONS}
          />
        </FormGroup>
      </StepPanel>

      <StepPanel id="contact">
        <StepHeader
          icon={<MapPin size={22} />}
          title="Contact & location"
          description="How people reach and find the school."
        />
        <FormGroup title="Contact">
          <MobileTextField
            label="Email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            placeholder="info@school.edu.in"
            value={form.email ?? ""}
            error={errors.email}
            onChange={(e) => updateField("email", e.target.value)}
            onBlur={() => touchField("email")}
          />
          <MobileTextField
            label="Contact number"
            type="tel"
            prefix={form.dial_code || "+91"}
            placeholder="10-digit mobile number"
            value={form.contact_number ?? ""}
            error={errors.contact_number}
            inputMode="numeric"
            maxLength={10}
            onChange={(e) => updateField("contact_number", e.target.value.replace(/\D/g, "").slice(0, 10))}
            onBlur={() => touchField("contact_number")}
          />
          <MobileTextField
            label="Website"
            prefix="https://"
            inputMode="url"
            autoCapitalize="none"
            placeholder="school.edu.in"
            value={stripUrlProtocol(form.website)}
            error={errors.website}
            onChange={(e) => updateField("website", withUrlProtocol(e.target.value.replace(/\s/g, "")))}
            onBlur={() => touchField("website")}
          />
        </FormGroup>
        <FormGroup title="Address">
          <MobileTextField
            label="Address"
            placeholder="123, MG Road"
            value={form.address ?? ""}
            onChange={(e) => updateField("address", e.target.value)}
          />
          <MobileTextField
            label={isLookingUpPincode ? "Pincode · looking up…" : "Pincode"}
            inputMode="numeric"
            maxLength={6}
            placeholder="110001"
            value={form.pincode ?? ""}
            error={errors.pincode ?? pincodeLookupError}
            onChange={(e) => updatePincode(e.target.value)}
            onBlur={() => touchField("pincode")}
          />
          <FieldRow>
            <MobileTextField
              label="City"
              value={form.city ?? ""}
              onChange={(e) => updateField("city", e.target.value)}
            />
            <MobileTextField
              label="State"
              value={form.state ?? ""}
              onChange={(e) => updateField("state", e.target.value)}
            />
          </FieldRow>
        </FormGroup>
      </StepPanel>

      <StepPanel id="principal">
        <StepHeader
          icon={<UserRound size={22} />}
          title="Principal"
          description="Who leads the school."
        />
        <FormGroup>
          <MobileSelectField
            label="Salutation"
            placeholder="Mr. / Mrs. / Miss"
            value={form.principal_salutation ?? ""}
            onChange={(value) => updateField("principal_salutation", value)}
            options={SALUTATION_OPTIONS}
          />
          <MobileTextField
            label="Principal name"
            autoCapitalize="words"
            placeholder="Rajesh Kumar"
            value={form.principal_name ?? ""}
            onChange={(e) => updateField("principal_name", e.target.value)}
          />
          <MobileTextField
            label="Principal email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            placeholder="principal@school.edu.in"
            value={form.principal_email ?? ""}
            error={errors.principal_email}
            onChange={(e) => updateField("principal_email", e.target.value)}
            onBlur={() => touchField("principal_email")}
          />
          <MobileTextField
            label="Principal phone"
            type="tel"
            placeholder="10-digit mobile number"
            value={form.principal_phone ?? ""}
            error={errors.principal_phone}
            onChange={(e) => updateField("principal_phone", e.target.value)}
            onBlur={() => touchField("principal_phone")}
          />
        </FormGroup>
      </StepPanel>
    </MultiStepForm>
  );
}

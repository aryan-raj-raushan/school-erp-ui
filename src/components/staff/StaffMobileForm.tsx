"use client";

import type { UseFormReturn } from "react-hook-form";
import { Briefcase, History, KeyRound, Landmark, MapPin, User } from "lucide-react";
import {
  ControlledChoiceChips,
  ControlledSelectField,
  ControlledToggleRow,
  FormGroup,
  MobileMultiSelectField,
  MobileTextArea,
  MobileTextField,
  MultiStepForm,
  PhotoHero,
  StepHeader,
  StepPanel,
  type MobileMultiSelectFieldProps,
  type PhotoHeroProps,
} from "@/components/ui";
import { useMultiStepForm, type FormStep } from "@/hooks/useMultiStepForm";
import type { StaffFormValues } from "@/lib/validations/staff.validation";
import { BLOOD_GROUPS, SALUTATION_OPTIONS } from "@/constants";
import type { Staff } from "@/types";
import type { StaffDocumentKind } from "@/hooks/useStaffDetail";
import { StaffDocumentField } from "./StaffDocumentField";

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
] as const;

const BASE_STEPS: ReadonlyArray<FormStep<StaffFormValues>> = [
  {
    id: "personal",
    label: "Personal",
    fields: ["salutation", "first_name", "last_name", "gender", "date_of_birth", "blood_group"],
  },
  {
    id: "contact",
    label: "Contact",
    fields: [
      "dial_code", "phone_number", "email", "address", "pincode", "city", "state",
      "permanent_address", "father_name", "husband_name",
    ],
  },
  {
    id: "employment",
    label: "Employment",
    fields: [
      "role_id", "reporting_to_id", "joining_date", "employee_code", "qualification",
    ],
  },
  {
    id: "experience",
    label: "Experience",
    fields: ["previous_employer", "previous_role", "total_experience"],
  },
  {
    id: "bank",
    label: "Bank & IDs",
    fields: ["bank_account_holder", "bank_name", "bank_account_number", "bank_ifsc", "aadhaar_number", "pan_number"],
  },
];

const LOGIN_STEP: FormStep<StaffFormValues> = {
  id: "login",
  label: "Login",
  fields: ["password", "is_active"],
};

export interface StaffMobileFormProps {
  form: UseFormReturn<StaffFormValues>;
  isNew: boolean;
  fullName: string;
  isSubmitting: boolean;
  onSubmit: () => Promise<unknown> | unknown;
  onCancel?: () => void;
  photo: PhotoHeroProps;
  roles: ReadonlyArray<{ id: string; name: string }>;
  managers: ReadonlyArray<Pick<Staff, "id" | "first_name" | "last_name">>;
  currentStaffId?: string;
  classTeacherPicker?: Pick<MobileMultiSelectFieldProps, "options" | "value" | "onChange">;
  banner?: React.ReactNode;
  pincodeLookup: { isLooking: boolean; lookupError?: string };
  documents: {
    pending: Partial<Record<StaffDocumentKind, File>>;
    uploading: StaffDocumentKind | null;
    onSelect: (kind: StaffDocumentKind, file: File) => Promise<void>;
  };
}

export function StaffMobileForm({
  form,
  isNew,
  fullName,
  isSubmitting,
  onSubmit,
  onCancel,
  photo,
  roles,
  managers,
  currentStaffId,
  classTeacherPicker,
  banner,
  pincodeLookup,
  documents,
}: StaffMobileFormProps) {
  const { control, register, watch, formState } = form;
  const errors = formState.errors;

  const steps = isNew ? [...BASE_STEPS, LOGIN_STEP] : BASE_STEPS;
  const wizard = useMultiStepForm({ form, steps, submit: onSubmit });

  const firstName = watch("first_name") ?? "";
  const lastName = watch("last_name") ?? "";

  return (
    <MultiStepForm
      title={isNew ? "Add employee" : fullName}
      steps={wizard.progress}
      activeId={wizard.activeId}
      onSelectStep={wizard.goTo}
      isFirst={wizard.isFirst}
      isLast={wizard.isLast}
      onBack={wizard.back}
      onNext={wizard.next}
      onSubmit={wizard.submit}
      submitLabel={isNew ? "Add employee" : "Save changes"}
      isSubmitting={isSubmitting}
      quickSave={!isNew}
      onCancel={onCancel}
      banner={banner}
    >
      <StepPanel id="personal">
        <StepHeader
          icon={<User size={22} />}
          title="About the employee"
          description="Name, birth date and a photo."
        />
        <PhotoHero {...photo} name={`${firstName} ${lastName}`.trim()} />
        <FormGroup title="Name">
          <ControlledSelectField
            control={control}
            name="salutation"
            label="Salutation"
            placeholder="Mr. / Mrs. / Miss"
            options={SALUTATION_OPTIONS}
          />
          <MobileTextField
            label="First name"
            required
            placeholder="First name"
            autoCapitalize="words"
            error={errors.first_name?.message}
            {...register("first_name")}
          />
          <MobileTextField
            label="Last name"
            placeholder="Last name"
            autoCapitalize="words"
            {...register("last_name")}
          />
        </FormGroup>
        <FormGroup title="Personal">
          <ControlledChoiceChips
            control={control}
            name="gender"
            label="Gender"
            required
            options={GENDER_OPTIONS}
          />
          <MobileTextField
            label="Date of birth"
            type="date"
            required
            error={errors.date_of_birth?.message}
            {...register("date_of_birth")}
          />
          <ControlledSelectField
            control={control}
            name="blood_group"
            label="Blood group"
            placeholder="Select blood group"
            options={BLOOD_GROUPS}
          />
        </FormGroup>
      </StepPanel>

      <StepPanel id="contact">
        <StepHeader
          icon={<MapPin size={22} />}
          title="Contact & address"
          description="How to reach the employee."
        />
        <input type="hidden" {...register("dial_code")} />
        <FormGroup title="Contact">
          <MobileTextField
            label="Phone"
            required
            prefix="+91"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            error={errors.phone_number?.message}
            {...register("phone_number")}
          />
          <MobileTextField
            label="Email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            placeholder="name@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
        </FormGroup>
        <FormGroup title="Address">
          <MobileTextArea
            label="Current address"
            placeholder="House no., street, area"
            {...register("address")}
          />
          <MobileTextField
            label="Pincode"
            inputMode="numeric"
            maxLength={6}
            placeholder="411001"
            error={errors.pincode?.message ?? pincodeLookup.lookupError}
            {...register("pincode")}
          />
          <MobileTextField label="City" placeholder={pincodeLookup.isLooking ? "Looking up…" : undefined} {...register("city")} />
          <MobileTextField label="State" placeholder={pincodeLookup.isLooking ? "Looking up…" : undefined} {...register("state")} />
          <MobileTextArea
            label="Permanent address"
            placeholder="Same as current if unchanged"
            {...register("permanent_address")}
          />
        </FormGroup>
        <FormGroup title="Family">
          <MobileTextField label="Father's name" {...register("father_name")} />
          <MobileTextField label="Husband's name" {...register("husband_name")} />
        </FormGroup>
      </StepPanel>

      <StepPanel id="employment">
        <StepHeader
          icon={<Briefcase size={22} />}
          title="Employment"
          description="Role and reporting details."
        />
        <FormGroup title="Role">
          <ControlledSelectField
            control={control}
            name="role_id"
            label="Role"
            required
            placeholder="Select role"
            options={roles.map((r) => ({ value: r.id, label: r.name }))}
          />
          <ControlledSelectField
            control={control}
            name="reporting_to_id"
            label="Reporting to"
            placeholder="Select manager"
            options={managers
              .filter((m) => m.id !== currentStaffId)
              .map((m) => ({
                value: m.id,
                label: `${m.first_name} ${m.last_name ?? ""}`.trim(),
              }))}
          />
          {classTeacherPicker && (
            <MobileMultiSelectField
              label="Class teacher of"
              placeholder="Select sections"
              {...classTeacherPicker}
            />
          )}
        </FormGroup>
        <FormGroup title="Details">
          <MobileTextField label="Joining date" type="date" {...register("joining_date")} />
          <MobileTextField label="Employee code" placeholder="EMP-001" {...register("employee_code")} />
          <MobileTextField
            label="Qualification"
            placeholder="M.Ed, B.Sc …"
            {...register("qualification")}
          />
        </FormGroup>
      </StepPanel>

      <StepPanel id="experience">
        <StepHeader
          icon={<History size={22} />}
          title="Work experience"
          description="Optional — previous employment."
        />
        <FormGroup>
          <MobileTextField label="Previous employer" {...register("previous_employer")} />
          <MobileTextField label="Role at previous employer" {...register("previous_role")} />
          <MobileTextField
            label="Total experience"
            placeholder="e.g. 5 years"
            {...register("total_experience")}
          />
        </FormGroup>
      </StepPanel>

      <StepPanel id="bank">
        <StepHeader
          icon={<Landmark size={22} />}
          title="Bank & identity"
          description="Used for payroll and records."
        />
        <FormGroup title="Bank account">
          <MobileTextField label="Account holder name" error={errors.bank_account_holder?.message} {...register("bank_account_holder")} />
          <MobileTextField label="Bank name" error={errors.bank_name?.message} {...register("bank_name")} />
          <MobileTextField
            label="Account number"
            inputMode="numeric"
            maxLength={18}
            error={errors.bank_account_number?.message}
            {...register("bank_account_number")}
          />
          <MobileTextField
            label="IFSC code"
            maxLength={11}
            autoCapitalize="characters"
            placeholder="SBIN0001234"
            error={errors.bank_ifsc?.message}
            {...register("bank_ifsc", { setValueAs: (v?: string) => (v ?? "").toUpperCase() })}
          />
        </FormGroup>
        <FormGroup title="Identity documents">
          <MobileTextField
            label="Aadhaar number"
            inputMode="numeric"
            maxLength={12}
            error={errors.aadhaar_number?.message}
            {...register("aadhaar_number")}
          />
          <StaffDocumentField
            label="Aadhaar card"
            url={watch("aadhaar_document_url")}
            pendingFile={documents.pending.aadhaar}
            isUploading={documents.uploading === "aadhaar"}
            onSelect={(file) => void documents.onSelect("aadhaar", file)}
          />
          <MobileTextField
            label="PAN number"
            maxLength={10}
            autoCapitalize="characters"
            placeholder="ABCDE1234F"
            error={errors.pan_number?.message}
            {...register("pan_number", { setValueAs: (v?: string) => (v ?? "").toUpperCase() })}
          />
          <StaffDocumentField
            label="PAN card"
            url={watch("pan_document_url")}
            pendingFile={documents.pending.pan}
            isUploading={documents.uploading === "pan"}
            onSelect={(file) => void documents.onSelect("pan", file)}
          />
        </FormGroup>
      </StepPanel>

      {isNew && (
        <StepPanel id="login">
          <StepHeader
            icon={<KeyRound size={22} />}
            title="Login details"
            description="They sign in with their phone number. Leave the password blank to generate a temporary one."
          />
          <FormGroup>
            <MobileTextField
              label="Password"
              type="password"
              placeholder="Leave blank to auto-generate"
              autoCapitalize="none"
              error={errors.password?.message}
              {...register("password")}
            />
            <ControlledToggleRow
              control={control}
              name="is_active"
              label="Enabled"
              description="Allow this employee to sign in"
            />
          </FormGroup>
        </StepPanel>
      )}
    </MultiStepForm>
  );
}

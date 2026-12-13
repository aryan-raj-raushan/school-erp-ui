"use client";

import type * as React from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useStaffDetail, getStaffRoleLabel } from "@/hooks/useStaffDetail";
import { BLOOD_GROUP_LABEL, GENDER_LABEL, BLOOD_GROUPS, SALUTATION_OPTIONS } from "@/constants";
import {
  Div,
  H2,
  P,
  Input,
  Textarea,
  FormField,
  Badge,
  Spinner,
  PageHeader,
  type PageHeaderConfig,
  FormGrid,
  MultiSelect,
  PhotoUpload,
  PhoneField,
  ResponsiveSelect,
  SavedFormBanner,
} from "@/components/ui";
import { useIsMobileReady } from "@/hooks/useIsMobileReady";
import { StaffMobileProfile } from "@/components/staff/StaffMobileProfile";
import { StaffMobileForm } from "@/components/staff/StaffMobileForm";
import { CredentialsDialog } from "@/components/shared/CredentialsDialog";
import { StaffDocumentField } from "@/components/staff/StaffDocumentField";
import { PERMISSIONS } from "@/constants/permissions.registry";

const maskTail = (value?: string | null) =>
  value ? `${"•".repeat(Math.max(value.length - 4, 0))}${value.slice(-4)}` : undefined;

export function StaffDetail({ id }: { id: string }) {
  const isNew = id === "create-new";
  const resolvedId = id === "create-new" ? undefined : id;

  const viewportIsMobile = useIsMobileReady();
  const isMobile = !!viewportIsMobile;

  const {
    staff,
    isEditing,
    setIsEditing,
    form,
    isLoadingData,
    profileImageUrl,
    isUploadingImage,
    imageInputRef,
    onImageChange,
    handleNativeImagePick,
    isNative,
    roles,
    staffMembers,
    fullName,
    reportingToName,
    classTeacherOf,
    classTeacherPicker,
    isSubmitting,
    handleSubmit,
    handleBack,
    handleCancelEdit,
    refetch,
    hasSavedDraft,
    restoreSavedDraft,
    discardSavedDraft,
    pincodeLookup,
    documents,
    issuedCredentials,
    closeIssuedCredentials,
  } = useStaffDetail(resolvedId);
  const errors = form.formState.errors;

  const credentialsDialog = (
    <CredentialsDialog
      title="Staff login"
      credentials={issuedCredentials}
      onClose={closeIssuedCredentials}
    />
  );

  if (isLoadingData || viewportIsMobile === undefined) {
    return (
      <Div type="row" justify="center" align="center" className="py-32">
        <Spinner size="lg" />
      </Div>
    );
  }

  if (isMobile && !isNew && !isEditing && staff) {
    return (
      <StaffMobileProfile
        staff={staff}
        fullName={fullName}
        roleLabel={getStaffRoleLabel(staff, roles)}
        reportingToName={reportingToName}
        classTeacherOf={classTeacherOf}
        onEdit={() => setIsEditing(true)}
        onRefresh={refetch}
      />
    );
  }

  if (isMobile) {
    return (
      <>
        {credentialsDialog}
        <StaffMobileForm
          form={form}
          isNew={isNew}
          fullName={fullName}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={isNew ? undefined : handleCancelEdit}
          photo={{
            url: profileImageUrl,
            isUploading: isUploadingImage,
            onFileChange: onImageChange,
            inputRef: imageInputRef,
            onPick: isNative ? handleNativeImagePick : undefined,
          }}
          roles={roles}
          managers={staffMembers}
          currentStaffId={resolvedId}
          classTeacherPicker={classTeacherPicker}
          pincodeLookup={pincodeLookup}
          documents={documents}
          banner={
            isNew && hasSavedDraft ? (
              <SavedFormBanner onContinue={restoreSavedDraft} onDiscard={discardSavedDraft} />
            ) : undefined
          }
        />
      </>
    );
  }

  const pageHeaderConfig: PageHeaderConfig = {
    sticky: true,
    title: isNew ? "Add Employee" : fullName,
    subtitle:
      !isNew && staff?.employee_code
        ? `Employee Code: ${staff.employee_code}`
        : "",
    badge:
      !isNew && !isEditing ? (
        <Badge variant={staff?.is_active ? "success" : "default"}>
          {staff?.is_active ? "Active" : "Inactive"}
        </Badge>
      ) : undefined,
      backButton: true,
    actions: [
      {
        label: "Edit",
        permission: PERMISSIONS.staff.update,
        showNoLabel: isMobile,
        icon: <Pencil size={14} />,
        onClick: () => setIsEditing(true),
        hidden: isNew || isEditing,
      },
      {
        label: "Cancel",
        variant: "outline",
        onClick: handleCancelEdit,
        hidden: isNew || !isEditing,
      },
      {
        label: isNew ? "Add Employee" : "Save Changes",
        onClick: () => handleSubmit(),
        loading: isSubmitting,
        hidden: !isEditing && !isNew,
      },
    ],
  };

  return (
    <Div type="col" gap="md" className="max-w-7xl">
      {credentialsDialog}
      {/* Header */}
      <PageHeader {...pageHeaderConfig} />

      {isNew && hasSavedDraft && (
        <SavedFormBanner
          onContinue={restoreSavedDraft}
          onDiscard={discardSavedDraft}
        />
      )}

      {!isEditing && !isNew && staff && (
        <Div type="col" gap="md">
          <Div
            type="col"
            gap="sm"
            className="rounded-xl border border-border bg-card p-5"
          >
            <Div type="row" gap="lg" align="center">
              <PhotoUpload
                url={profileImageUrl}
                size="md"
                disabled
                onFileChange={() => {}}
              />
              <Div type="col" gap="xs">
                <H2>{fullName}</H2>
                <Badge variant="info">
                  {getStaffRoleLabel(staff, roles) ?? ""}
                </Badge>
                <Badge variant={staff.is_active ? "success" : "default"}>
                  {staff.is_active ? "Active" : "Inactive"}
                </Badge>
              </Div>
            </Div>
          </Div>

          <ViewSection title="Personal Information">
            <ViewField label="Salutation" value={staff.salutation} />
            <ViewField label="First Name" value={staff.first_name} />
            <ViewField label="Last Name" value={staff.last_name} />
            <ViewField
              label="Phone"
              value={
                staff.phone_number
                  ? `${staff.dial_code ?? "+91"} ${staff.phone_number}`
                  : undefined
              }
            />
            <ViewField label="Email" value={staff.email} />
            <ViewField
              label="Gender"
              value={staff.gender ? GENDER_LABEL[staff.gender] ?? staff.gender : undefined}
            />
            <ViewField label="Date of Birth" value={staff.date_of_birth ? formatDate(staff.date_of_birth) : undefined} />
            <ViewField
              label="Blood Group"
              value={
                staff.blood_group
                  ? BLOOD_GROUP_LABEL[staff.blood_group] ?? staff.blood_group
                  : undefined
              }
            />
            <ViewField label="Father's Name" value={staff.father_name} />
            <ViewField label="Husband's Name" value={staff.husband_name} />
            <ViewField label="Address" value={staff.address} wide />
            <ViewField label="Pincode" value={staff.pincode} />
            <ViewField label="City" value={staff.city} />
            <ViewField label="State" value={staff.state} />
            <ViewField label="Permanent Address" value={staff.permanent_address} wide />
          </ViewSection>

          <ViewSection title="Bank Details">
            <ViewField label="Account Holder Name" value={staff.bank_account_holder} />
            <ViewField label="Bank Name" value={staff.bank_name} />
            <ViewField label="Account Number" value={maskTail(staff.bank_account_number)} />
            <ViewField label="IFSC Code" value={staff.bank_ifsc} />
          </ViewSection>

          <ViewSection title="Identity Documents">
            <ViewField label="Aadhaar Number" value={maskTail(staff.aadhaar_number)} />
            <StaffDocumentField label="Aadhaar Card" url={staff.aadhaar_document_url} disabled />
            <ViewField label="PAN Number" value={staff.pan_number} />
            <StaffDocumentField label="PAN Card" url={staff.pan_document_url} disabled />
          </ViewSection>

          <ViewSection title="Employment">
            <ViewField label="Role" value={getStaffRoleLabel(staff, roles)} />
            <ViewField label="Reporting To" value={reportingToName} />
            <ViewField label="Class Teacher Of" value={classTeacherOf} />
            <ViewField label="Joining Date" value={staff.joining_date ? formatDate(staff.joining_date) : undefined} />
            <ViewField label="Employee Code" value={staff.employee_code} />
            <ViewField label="Qualification" value={staff.qualification} />
            <ViewField label="Smart Card Number" value={staff.rfid_card_number} />
          </ViewSection>

          <ViewSection title="Work Experience">
            <ViewField label="Previous Employer" value={staff.previous_employer} />
            <ViewField label="Role at Previous Employer" value={staff.previous_role} />
            <ViewField label="Total Experience" value={staff.total_experience} />
          </ViewSection>
        </Div>
      )}

      {/* Create / Edit form */}
      {(isEditing || isNew) && (
        <form id="staff-form" onSubmit={handleSubmit}>
          <Div type="col" gap="md">
            {/* Personal information */}
            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Personal Information
              </H2>

              <PhotoUpload
                url={profileImageUrl}
                isUploading={isUploadingImage}
                onFileChange={onImageChange}
                onPick={isNative ? handleNativeImagePick : undefined}
                inputRef={imageInputRef}
                hint="JPG, PNG or WebP · max 10MB"
              />

              <FormGrid>
                <FormField label="Salutation">
                  <ResponsiveSelect
                    {...form.register("salutation")}
                    customPlaceholder="Mr. / Mrs. / Miss"
                    options={SALUTATION_OPTIONS}
                  />
                </FormField>
                <FormField
                  label="First Name"
                  required
                  error={form.formState.errors.first_name?.message}
                >
                  <Input
                    placeholder="Enter first name"
                    {...form.register("first_name")}
                  />
                </FormField>
                <FormField label="Last Name">
                  <Input
                    placeholder="Enter last name"
                    {...form.register("last_name")}
                  />
                </FormField>
                <PhoneField
                  label="Phone"
                  required
                  dialCodeProps={form.register("dial_code")}
                  phoneProps={form.register("phone_number")}
                  phoneError={form.formState.errors.phone_number?.message}
                />
                <FormField
                  label="Email"
                  error={form.formState.errors.email?.message}
                >
                  <Input
                    type="email"
                    placeholder="Enter email"
                    {...form.register("email")}
                  />
                </FormField>
                <FormField
                  label="Gender"
                  required
                  error={form.formState.errors.gender?.message}
                >
                  <ResponsiveSelect
                    {...form.register("gender")}
                    customPlaceholder="Select gender"
                    options={[
                      { value: "MALE", label: "Male" },
                      { value: "FEMALE", label: "Female" },
                      { value: "OTHER", label: "Other" },
                    ]}
                  />
                </FormField>
                <FormField
                  label="Date of Birth"
                  required
                  error={form.formState.errors.date_of_birth?.message}
                >
                  <Input type="date" {...form.register("date_of_birth")} />
                </FormField>
                <FormField label="Blood Group">
                  <ResponsiveSelect
                    {...form.register("blood_group")}
                    customPlaceholder="Select blood group"
                    options={BLOOD_GROUPS.map((bg) => ({
                      value: bg.value,
                      label: bg.label,
                    }))}
                  />
                </FormField>
                <FormField label="Father's Name">
                  <Input
                    placeholder="Enter father's name"
                    {...form.register("father_name")}
                  />
                </FormField>
                <FormField label="Husband's Name">
                  <Input
                    placeholder="Enter husband's name"
                    {...form.register("husband_name")}
                  />
                </FormField>
                <FormField label="Address" className="col-span-full">
                  <Textarea
                    rows={2}
                    placeholder="Enter current address"
                    {...form.register("address")}
                  />
                </FormField>
                <FormField
                  label="Pincode"
                  error={errors.pincode?.message ?? pincodeLookup.lookupError}
                  hint={pincodeLookup.isLooking ? "Looking up…" : "City and state fill in automatically"}
                >
                  <Input inputMode="numeric" maxLength={6} placeholder="411001" {...form.register("pincode")} />
                </FormField>
                <FormField label="City" error={errors.city?.message}>
                  <Input placeholder="Enter city" {...form.register("city")} />
                </FormField>
                <FormField label="State" error={errors.state?.message}>
                  <Input placeholder="Enter state" {...form.register("state")} />
                </FormField>
                <FormField label="Permanent Address" className="col-span-full">
                  <Textarea
                    rows={2}
                    placeholder="Enter permanent address"
                    {...form.register("permanent_address")}
                  />
                </FormField>
              </FormGrid>
            </Div>

            {/* Employment information */}
            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Employment
              </H2>

              <FormGrid>
                <FormField
                  label="Role"
                  required
                  error={form.formState.errors.role_id?.message}
                >
                  <ResponsiveSelect
                    {...form.register("role_id")}
                    customPlaceholder="Select role"
                    options={roles.map((r) => ({
                      value: r.id,
                      label: r.name,
                    }))}
                  />
                </FormField>
                <FormField label="Reporting To">
                  <ResponsiveSelect
                    {...form.register("reporting_to_id")}
                    customPlaceholder="Select manager"
                    options={staffMembers
                      .filter((s) => s.id !== (resolvedId ?? ""))
                      .map((s) => ({
                        value: s.id,
                        label: `${s.first_name} ${s.last_name ?? ""}`,
                      }))}
                  />
                </FormField>
                {classTeacherPicker && (
                  <FormField label="Class Teacher Of">
                    <MultiSelect {...classTeacherPicker} placeholder="Select sections" />
                  </FormField>
                )}
                <FormField label="Joining Date">
                  <Input type="date" {...form.register("joining_date")} />
                </FormField>
                <FormField label="Employee Code">
                  <Input
                    placeholder="EMP-001"
                    {...form.register("employee_code")}
                  />
                </FormField>
                <FormField label="Qualification">
                  <Input
                    placeholder="M.Ed, B.Sc, etc."
                    {...form.register("qualification")}
                  />
                </FormField>
                <FormField
                  label="Smart Card Number"
                  hint="Managed from Smart Attendance page"
                >
                  <Input
                    readOnly
                    {...form.register("rfid_card_number")}
                    className="bg-muted cursor-not-allowed"
                  />
                </FormField>
              </FormGrid>
            </Div>

            {/* Work experience */}
            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Work Experience
              </H2>
              <FormGrid>
                <FormField label="Previous Employer">
                  <Input
                    placeholder="Previous employer name"
                    {...form.register("previous_employer")}
                  />
                </FormField>
                <FormField label="Role at Previous Employer">
                  <Input
                    placeholder="Previous role"
                    {...form.register("previous_role")}
                  />
                </FormField>
                <FormField label="Total Experience">
                  <Input
                    placeholder="e.g. 5 years"
                    {...form.register("total_experience")}
                  />
                </FormField>
              </FormGrid>
            </Div>

            <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-5">
              <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Bank Details
              </H2>
              <FormGrid>
                <FormField label="Account Holder Name" error={errors.bank_account_holder?.message}>
                  <Input placeholder="As printed on the passbook" {...form.register("bank_account_holder")} />
                </FormField>
                <FormField label="Bank Name" error={errors.bank_name?.message}>
                  <Input placeholder="e.g. State Bank of India" {...form.register("bank_name")} />
                </FormField>
                <FormField label="Account Number" error={errors.bank_account_number?.message}>
                  <Input inputMode="numeric" maxLength={18} placeholder="9 to 18 digits" {...form.register("bank_account_number")} />
                </FormField>
                <FormField label="IFSC Code" error={errors.bank_ifsc?.message}>
                  <Input
                    maxLength={11}
                    placeholder="SBIN0001234"
                    className="uppercase"
                    {...form.register("bank_ifsc", { setValueAs: (v?: string) => (v ?? "").toUpperCase() })}
                  />
                </FormField>
              </FormGrid>
            </Div>

            <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-5">
              <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Identity Documents
              </H2>
              <FormGrid>
                <FormField label="Aadhaar Number" error={errors.aadhaar_number?.message}>
                  <Input inputMode="numeric" maxLength={12} placeholder="12-digit Aadhaar" {...form.register("aadhaar_number")} />
                </FormField>
                <StaffDocumentField
                  label="Aadhaar Card"
                  url={form.watch("aadhaar_document_url")}
                  pendingFile={documents.pending.aadhaar}
                  isUploading={documents.uploading === "aadhaar"}
                  onSelect={(file) => void documents.onSelect("aadhaar", file)}
                />
                <FormField label="PAN Number" error={errors.pan_number?.message}>
                  <Input
                    maxLength={10}
                    placeholder="ABCDE1234F"
                    className="uppercase"
                    {...form.register("pan_number", { setValueAs: (v?: string) => (v ?? "").toUpperCase() })}
                  />
                </FormField>
                <StaffDocumentField
                  label="PAN Card"
                  url={form.watch("pan_document_url")}
                  pendingFile={documents.pending.pan}
                  isUploading={documents.uploading === "pan"}
                  onSelect={(file) => void documents.onSelect("pan", file)}
                />
              </FormGrid>
            </Div>

            {/* Login details — only on create */}
            {isNew && (
              <Div
                type="col"
                gap="md"
                className="rounded-xl border border-border bg-card p-5"
              >
                <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Login Details
                </H2>
                <P color="muted" className="text-xs -mt-2">
                  Staff log in with their phone number. Leave the password blank to
                  generate a temporary one; it is shown after saving and must be
                  changed at first login.
                </P>
                <FormGrid>
                  <FormField
                    label="Password"
                    error={form.formState.errors.password?.message}
                  >
                    <Input
                      type="password"
                      placeholder="Leave blank to auto-generate"
                      {...form.register("password")}
                    />
                  </FormField>
                  <Div type="row" align="center" gap="sm" className="pt-6">
                    <input
                      type="checkbox"
                      id="is_active"
                      {...form.register("is_active")}
                      defaultChecked
                      className="h-4 w-4 rounded border-border"
                    />
                    <label
                      htmlFor="is_active"
                      className="text-sm select-none cursor-pointer"
                    >
                      Enabled
                    </label>
                  </Div>
                </FormGrid>
              </Div>
            )}
          </Div>
        </form>
      )}
    </Div>
  );
}

function ViewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-5">
      <H2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
        {title}
      </H2>
      <FormGrid>{children}</FormGrid>
    </Div>
  );
}

function ViewField({ label, value, wide }: { label: string; value?: string | null; wide?: boolean }) {
  return (
    <FormField label={label} className={wide ? "col-span-full" : undefined}>
      <P className="min-h-11 rounded-[8px] border border-border/60 bg-muted/30 px-4 py-2.5 text-sm whitespace-pre-wrap">
        {value?.trim() ? value : "—"}
      </P>
    </FormField>
  );
}

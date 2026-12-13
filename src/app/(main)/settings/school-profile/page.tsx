'use client';

import { useSchoolProfile } from '@/hooks/useSchoolProfile';
import { ImageUpload } from '@/components/shared/ImageUpload';
import {
  Div,
  H3,
  Button,
  Input,
  Spinner,
  FormField,
  PageHeader,
  PageCol,
  ResponsiveSelect,
  PageHeaderConfig,
  PhoneInput,
  WebsiteInput,
} from '@/components/ui';
import {
  SCHOOL_PROFILE_PAGE,
  BOARD_TYPE_OPTIONS,
  MARKING_SYSTEM_OPTIONS,
  TIMEZONE_OPTIONS,
} from '@/constants/school-profile.constants';
import { SALUTATION_OPTIONS } from '@/constants/person.constants';
import { useIsMobile } from '@/hooks/use-mobile';
import { SchoolProfileMobileForm } from '@/components/settings/SchoolProfileMobileForm';
import { PERMISSIONS } from '@/constants/permissions.registry';

export default function SchoolProfilePage() {
  const isMobile = useIsMobile();
  const {
    school,
    form,
    errors,
    isLoading,
    isSaving,
    updateField,
    touchField,
    updatePincode,
    isLookingUpPincode,
    pincodeLookupError,
    save,
    uploadLogo,
  } = useSchoolProfile();

  if (isLoading) {
    return (
      <PageCol>
        <Div type="row" justify="center" padding="p-12">
          <Spinner />
        </Div>
      </PageCol>
    );
  }

  if (isMobile) {
    return (
      <SchoolProfileMobileForm
        schoolCode={school?.code ?? ''}
        form={form}
        errors={errors}
        updateField={updateField}
        touchField={touchField}
        updatePincode={updatePincode}
        isLookingUpPincode={isLookingUpPincode}
        pincodeLookupError={pincodeLookupError}
        isSaving={isSaving}
        onSave={save}
        uploadLogo={uploadLogo}
      />
    );
  }

  const pageHeaderConfig: PageHeaderConfig = {
      title: SCHOOL_PROFILE_PAGE.title,
      subtitle: SCHOOL_PROFILE_PAGE.subtitle,
      actions: [
        {
          label: isSaving ? SCHOOL_PROFILE_PAGE.saving : SCHOOL_PROFILE_PAGE.save,
          permission: PERMISSIONS.schoolSettings.update,
          onClick: () => save(),
        },
      ],
    };

  return (
    <PageCol>
      <PageHeader {...pageHeaderConfig}
      />

      <Div type="col" gap="lg">
        {/* Basic Information */}
        <Div variant="card" type="col" gap="md" padding="p-6">
          <H3>{SCHOOL_PROFILE_PAGE.sections.basic}</H3>
          <Div type="grid" cols={2} gap="md">
            <FormField label={SCHOOL_PROFILE_PAGE.fields.name} required error={errors.name}>
              <Input
                value={form.name ?? ''}
                error={errors.name}
                onChange={(e) => updateField('name', e.target.value)}
                onBlur={() => touchField('name')}
                placeholder="Delhi Public School"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.code}>
              <Input value={school?.code ?? ''} disabled readOnly />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.udise_code} error={errors.udise_code}>
              <Input
                value={form.udise_code ?? ''}
                error={errors.udise_code}
                inputMode="numeric"
                maxLength={11}
                onChange={(e) => updateField('udise_code', e.target.value)}
                onBlur={() => touchField('udise_code')}
                placeholder="27050101101"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.affiliation_number}>
              <Input
                value={form.affiliation_number ?? ''}
                onChange={(e) => updateField('affiliation_number', e.target.value)}
                placeholder="530/2022"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.established_year} error={errors.established_year}>
              <Input
                type="number"
                value={form.established_year ?? ''}
                error={errors.established_year}
                onChange={(e) => updateField('established_year', e.target.value ? Number(e.target.value) : undefined)}
                onBlur={() => touchField('established_year')}
                placeholder="1995"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.timezone}>
              <ResponsiveSelect
                value={form.timezone ?? 'Asia/Kolkata'}
                onChange={(e) => updateField('timezone', e.target.value)}
                options={TIMEZONE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
              />
            </FormField>
          </Div>
        </Div>

        {/* Academic Configuration */}
        <Div variant="card" type="col" gap="md" padding="p-6">
          <H3>{SCHOOL_PROFILE_PAGE.sections.academic}</H3>
          <Div type="grid" cols={2} gap="md">
            <FormField label={SCHOOL_PROFILE_PAGE.fields.board_type}>
              <ResponsiveSelect
                value={form.board_type ?? ''}
                onChange={(e) => updateField('board_type', e.target.value)}
                customPlaceholder="Select board"
                options={BOARD_TYPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.marking_system}>
              <ResponsiveSelect
                value={form.marking_system ?? ''}
                onChange={(e) => updateField('marking_system', e.target.value)}
                customPlaceholder="Select system"
                options={MARKING_SYSTEM_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
              />
            </FormField>
          </Div>
        </Div>

        {/* Contact Details */}
        <Div variant="card" type="col" gap="md" padding="p-6">
          <H3>{SCHOOL_PROFILE_PAGE.sections.contact}</H3>
          <Div type="grid" cols={2} gap="md">
            <FormField label={SCHOOL_PROFILE_PAGE.fields.email} error={errors.email}>
              <Input
                type="email"
                value={form.email ?? ''}
                error={errors.email}
                onChange={(e) => updateField('email', e.target.value)}
                onBlur={() => touchField('email')}
                placeholder="info@school.edu.in"
              />
            </FormField>
            <PhoneInput
              label={SCHOOL_PROFILE_PAGE.fields.contact_number}
              value={form.contact_number}
              dialCode={form.dial_code || '+91'}
              error={errors.contact_number}
              onChange={(value) => updateField('contact_number', value)}
              onBlur={() => touchField('contact_number')}
            />
            <WebsiteInput
              label={SCHOOL_PROFILE_PAGE.fields.website}
              value={form.website}
              error={errors.website}
              onChange={(value) => updateField('website', value)}
              onBlur={() => touchField('website')}
            />
            <FormField label={SCHOOL_PROFILE_PAGE.fields.logo_url}>
              <ImageUpload
                currentUrl={form.logo_url}
                onUpload={uploadLogo}
                shape="square"
                size={88}
                label="Click to upload (JPG, PNG, WebP)"
              />
            </FormField>
          </Div>
        </Div>

        {/* Location */}
        <Div variant="card" type="col" gap="md" padding="p-6">
          <H3>{SCHOOL_PROFILE_PAGE.sections.location}</H3>
          <Div type="grid" cols={2} gap="md">
            <FormField label={SCHOOL_PROFILE_PAGE.fields.address} className="col-span-full">
              <Input
                value={form.address ?? ''}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="123, MG Road"
              />
            </FormField>
            <FormField
              label={SCHOOL_PROFILE_PAGE.fields.pincode}
              error={errors.pincode ?? pincodeLookupError}
              hint={isLookingUpPincode ? SCHOOL_PROFILE_PAGE.pincodeLookingUp : SCHOOL_PROFILE_PAGE.pincodeHint}
            >
              <Input
                inputMode="numeric"
                maxLength={6}
                value={form.pincode ?? ''}
                error={errors.pincode}
                onChange={(e) => updatePincode(e.target.value)}
                onBlur={() => touchField('pincode')}
                placeholder="110001"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.city}>
              <Input
                value={form.city ?? ''}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="New Delhi"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.state}>
              <Input
                value={form.state ?? ''}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="Delhi"
              />
            </FormField>
          </Div>
        </Div>

        {/* Principal Details */}
        <Div variant="card" type="col" gap="md" padding="p-6">
          <H3>{SCHOOL_PROFILE_PAGE.sections.principal}</H3>
          <Div type="grid" cols={2} gap="md">
            <FormField label={SCHOOL_PROFILE_PAGE.fields.principal_salutation}>
              <ResponsiveSelect
                value={form.principal_salutation ?? ''}
                onChange={(e) => updateField('principal_salutation', e.target.value)}
                customPlaceholder="Mr. / Mrs. / Miss"
                options={SALUTATION_OPTIONS}
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.principal_name}>
              <Input
                value={form.principal_name ?? ''}
                onChange={(e) => updateField('principal_name', e.target.value)}
                placeholder="Rajesh Kumar"
              />
            </FormField>
            <FormField label={SCHOOL_PROFILE_PAGE.fields.principal_email} error={errors.principal_email}>
              <Input
                type="email"
                value={form.principal_email ?? ''}
                error={errors.principal_email}
                onChange={(e) => updateField('principal_email', e.target.value)}
                onBlur={() => touchField('principal_email')}
                placeholder="principal@school.edu.in"
              />
            </FormField>
            <PhoneInput
              label={SCHOOL_PROFILE_PAGE.fields.principal_phone}
              value={form.principal_phone}
              error={errors.principal_phone}
              onChange={(value) => updateField('principal_phone', value)}
              onBlur={() => touchField('principal_phone')}
            />
          </Div>
        </Div>

        <Div type="row" justify="end">
          <Button permission={PERMISSIONS.schoolSettings.update} onClick={save} loading={isSaving}>
            {isSaving ? SCHOOL_PROFILE_PAGE.saving : SCHOOL_PROFILE_PAGE.save}
          </Button>
        </Div>
      </Div>
    </PageCol>
  );
}

'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ACCOUNT_PAGE, TEAM_PAGE } from '@/constants';
import { AuthContext, Role } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { useAuth } from '@/hooks/useAuth';
import { useCompanyAccount } from '@/hooks/useCompanyAccount';
import type { CompanyAccountProfile } from '@/services/company-account.service';
import {
  companyPasswordSchema,
  companyProfileSchema,
  type CompanyPasswordFormValues,
  type CompanyProfileFormValues,
} from '@/lib/validations/company-account.validation';
import { Button, Div, FormField, InfoRow, Input, PageCol, PageHeader, PhoneField, SectionCard, Spinner } from '@/components/ui';

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

function roleLabel(profile: CompanyAccountProfile) {
  return profile.company_role_name ?? (TEAM_PAGE.roleLabels as Record<string, string>)[profile.role] ?? profile.role;
}

export default function AccountPage() {
  const { user, setAuth } = useAuthStore();
  const { logout } = useAuth();
  const { profile, updateProfile, changePassword: submitPasswordChange } = useCompanyAccount();

  const profileForm = useForm<CompanyProfileFormValues>({ mode: 'onTouched', resolver: zodResolver(companyProfileSchema) });
  const passwordForm = useForm<CompanyPasswordFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(companyPasswordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({ first_name: profile.first_name, last_name: profile.last_name ?? '', phone_number: profile.phone_number ?? '' });
    }
  }, [profile, profileForm]);

  async function saveProfile(values: CompanyProfileFormValues) {
    try {
      const updated = await updateProfile({
        first_name: values.first_name,
        last_name: values.last_name || undefined,
        dial_code: '+91',
        phone_number: values.phone_number || null,
      });
      if (user) setAuth({ ...user, first_name: updated.first_name, last_name: updated.last_name }, AuthContext.COMPANY);
      toast.success(ACCOUNT_PAGE.saved);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update your profile');
    }
  }

  async function changePassword(values: CompanyPasswordFormValues) {
    try {
      await submitPasswordChange(values.current_password, values.new_password);
      toast.success(ACCOUNT_PAGE.passwordChanged);
      await logout();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to change your password');
    }
  }

  if (!profile) {
    return (
      <PageCol>
        <PageHeader title={ACCOUNT_PAGE.title} subtitle={ACCOUNT_PAGE.subtitle} />
        <Spinner />
      </PageCol>
    );
  }

  return (
    <PageCol>
      <PageHeader title={ACCOUNT_PAGE.title} subtitle={ACCOUNT_PAGE.subtitle} />

      <Div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Div className="lg:col-span-2">
          <SectionCard title={ACCOUNT_PAGE.details}>
            <form onSubmit={profileForm.handleSubmit(saveProfile)}>
              <Div type="col" gap="md" className="p-4 md:p-5">
                <Div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label={ACCOUNT_PAGE.labels.first_name} required error={profileForm.formState.errors.first_name?.message}>
                    <Input {...profileForm.register('first_name')} />
                  </FormField>
                  <FormField label={ACCOUNT_PAGE.labels.last_name} error={profileForm.formState.errors.last_name?.message}>
                    <Input {...profileForm.register('last_name')} />
                  </FormField>
                </Div>
                <FormField label={ACCOUNT_PAGE.labels.email} hint={ACCOUNT_PAGE.emailHint}>
                  <Input value={profile.email} readOnly disabled />
                </FormField>
                <PhoneField
                  label={ACCOUNT_PAGE.labels.phone}
                  phoneProps={profileForm.register('phone_number')}
                  phoneError={profileForm.formState.errors.phone_number?.message}
                />
                <Div type="row" justify="end">
                  <Button type="submit" loading={profileForm.formState.isSubmitting} disabled={!profileForm.formState.isDirty}>
                    {ACCOUNT_PAGE.save}
                  </Button>
                </Div>
              </Div>
            </form>
          </SectionCard>
        </Div>

        <SectionCard title={ACCOUNT_PAGE.labels.role}>
          <Div type="col" gap="sm" className="p-4 md:p-5">
            <InfoRow label={ACCOUNT_PAGE.labels.role} value={roleLabel(profile)} />
            <InfoRow
              label={ACCOUNT_PAGE.labels.schools}
              value={profile.role === Role.SUPER_ADMIN ? ACCOUNT_PAGE.labels.allSchools : String(profile.assigned_school_count)}
            />
            <InfoRow label={ACCOUNT_PAGE.labels.lastLogin} value={formatDate(profile.last_login_at)} />
            <InfoRow label={ACCOUNT_PAGE.labels.memberSince} value={formatDate(profile.created_at)} />
          </Div>
        </SectionCard>
      </Div>

      <SectionCard title={ACCOUNT_PAGE.security} subtitle={ACCOUNT_PAGE.passwordHint}>
        <form onSubmit={passwordForm.handleSubmit(changePassword)}>
          <Div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-3 md:p-5">
            <FormField label={ACCOUNT_PAGE.labels.current_password} error={passwordForm.formState.errors.current_password?.message}>
              <Input type="password" autoComplete="current-password" {...passwordForm.register('current_password')} />
            </FormField>
            <FormField label={ACCOUNT_PAGE.labels.new_password} error={passwordForm.formState.errors.new_password?.message}>
              <Input type="password" autoComplete="new-password" {...passwordForm.register('new_password')} />
            </FormField>
            <FormField label={ACCOUNT_PAGE.labels.confirm_password} error={passwordForm.formState.errors.confirm_password?.message}>
              <Input type="password" autoComplete="new-password" {...passwordForm.register('confirm_password')} />
            </FormField>
          </Div>
          <Div type="row" justify="end" className="px-4 pb-4 md:px-5 md:pb-5">
            <Button type="submit" variant="outline" loading={passwordForm.formState.isSubmitting}>
              {ACCOUNT_PAGE.changePassword}
            </Button>
          </Div>
        </form>
      </SectionCard>
    </PageCol>
  );
}

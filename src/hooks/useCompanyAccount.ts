'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CompanyAccountService, type CompanyAccountProfile } from '@/services/company-account.service';

type ProfileUpdate = Parameters<typeof CompanyAccountService.updateProfile>[0];

export function useCompanyAccount() {
  const [profile, setProfile] = useState<CompanyAccountProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    CompanyAccountService.getProfile()
      .then((data) => !cancelled && setProfile(data))
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : 'Failed to load your profile'));
    return () => {
      cancelled = true;
    };
  }, []);

  const updateProfile = useCallback(async (payload: ProfileUpdate) => {
    const updated = await CompanyAccountService.updateProfile(payload);
    setProfile(updated);
    return updated;
  }, []);

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => CompanyAccountService.changePassword(currentPassword, newPassword),
    [],
  );

  return { profile, updateProfile, changePassword };
}

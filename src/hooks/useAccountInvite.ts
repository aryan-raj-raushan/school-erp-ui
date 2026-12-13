'use client';

import { useCallback, useEffect, useState } from 'react';
import { CompanyAccountService } from '@/services/company-account.service';
import { StaffService } from '@/services/staff.service';

export type InviteAudience = 'team' | 'staff';

export type AccountInviteState =
  | { kind: 'checking' }
  | { kind: 'invalid' }
  | { kind: 'ready'; login: string; firstName: string };

const INVITES: Record<
  InviteAudience,
  {
    get: (token: string) => Promise<{ login: string; firstName: string }>;
    accept: (token: string, password: string) => Promise<void>;
  }
> = {
  team: {
    get: (token) => CompanyAccountService.getInvite(token).then((i) => ({ login: i.email, firstName: i.first_name })),
    accept: (token, password) => CompanyAccountService.acceptInvite(token, password),
  },
  staff: {
    get: (token) => StaffService.getInvite(token).then((i) => ({ login: i.login_id, firstName: i.first_name })),
    accept: (token, password) => StaffService.acceptInvite(token, password),
  },
};

export function useAccountInvite(audience: InviteAudience, token: string) {
  const [invite, setInvite] = useState<AccountInviteState>({ kind: 'checking' });

  useEffect(() => {
    let cancelled = false;
    INVITES[audience]
      .get(token)
      .then((data) => !cancelled && setInvite({ kind: 'ready', ...data }))
      .catch(() => !cancelled && setInvite({ kind: 'invalid' }));
    return () => {
      cancelled = true;
    };
  }, [audience, token]);

  const accept = useCallback((password: string) => INVITES[audience].accept(token, password), [audience, token]);

  return { invite, accept };
}

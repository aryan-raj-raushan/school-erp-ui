'use client';

import { useCallback, useEffect, useState } from 'react';
import { CompanyAccountService } from '@/services/company-account.service';

export type CompanyInviteState =
  | { kind: 'checking' }
  | { kind: 'invalid' }
  | { kind: 'ready'; email: string; firstName: string };

export function useCompanyInvite(token: string) {
  const [invite, setInvite] = useState<CompanyInviteState>({ kind: 'checking' });

  useEffect(() => {
    let cancelled = false;
    CompanyAccountService.getInvite(token)
      .then((data) => !cancelled && setInvite({ kind: 'ready', email: data.email, firstName: data.first_name }))
      .catch(() => !cancelled && setInvite({ kind: 'invalid' }));
    return () => {
      cancelled = true;
    };
  }, [token]);

  const accept = useCallback((password: string) => CompanyAccountService.acceptInvite(token, password), [token]);

  return { invite, accept };
}

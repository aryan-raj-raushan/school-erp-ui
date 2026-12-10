'use client';

import { useEffect, useState } from 'react';
import { SchoolStatusService, type PublicSchoolStatus } from '@/services/school-status.service';

export type PublicSchoolStatusState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; status: PublicSchoolStatus };

export function usePublicSchoolStatus(token: string | null) {
  const [state, setState] = useState<PublicSchoolStatusState>({ kind: 'loading' });

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    SchoolStatusService.getPublic(token)
      .then((status) => !cancelled && setState({ kind: 'ready', status }))
      .catch(() => !cancelled && setState({ kind: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [token]);

  return state;
}

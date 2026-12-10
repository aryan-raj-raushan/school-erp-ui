'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SCHOOL_STATUS_LINK_DIALOG } from '@/constants';
import { SchoolStatusService } from '@/services/school-status.service';

export function useSchoolStatusLink(schoolId: string) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    SchoolStatusService.getLink(schoolId)
      .then((value) => !cancelled && setToken(value))
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : 'Failed to load the status link'))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [schoolId]);

  const run = useCallback(async (action: () => Promise<void>) => {
    setIsBusy(true);
    try {
      await action();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsBusy(false);
    }
  }, []);

  const createLink = useCallback(
    () => run(async () => setToken(await SchoolStatusService.rotateLink(schoolId))),
    [run, schoolId],
  );

  const revokeLink = useCallback(
    () =>
      run(async () => {
        await SchoolStatusService.revokeLink(schoolId);
        setToken(null);
        toast.success(SCHOOL_STATUS_LINK_DIALOG.revoked);
      }),
    [run, schoolId],
  );

  return { token, isLoading, isBusy, createLink, revokeLink };
}

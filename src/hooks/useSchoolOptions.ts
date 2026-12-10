'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SchoolsService, type SchoolOption } from '@/services/schools.service';

export function useSchoolOptions() {
  const [schools, setSchools] = useState<SchoolOption[]>([]);

  useEffect(() => {
    let active = true;
    SchoolsService.options()
      .then((items) => {
        if (active) setSchools(items);
      })
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : 'Failed to load schools');
      });
    return () => {
      active = false;
    };
  }, []);

  return { schools };
}

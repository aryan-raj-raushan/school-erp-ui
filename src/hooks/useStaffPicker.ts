'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/api-error';
import { StaffService, type StaffOption } from '@/services/staff.service';

const STAFF_PICKER_LIMIT = 20;

/** Searchable list of active staff for choosing an employee; loads nothing until enabled. */
export function useStaffPicker(enabled = true) {
  const [allStaff, setAllStaff] = useState<StaffOption[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return;
    setIsLoading(true);
    StaffService.listOptions()
      .then((options) => setAllStaff(options.filter((s) => s.is_active)))
      .catch((err) => toast.error(errorMessage(err, 'Failed to load employees')))
      .finally(() => setIsLoading(false));
  }, [enabled]);

  const staffList = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allStaff
      .filter((s) => `${s.first_name} ${s.last_name ?? ''} ${s.employee_code ?? ''}`.toLowerCase().includes(query))
      .slice(0, STAFF_PICKER_LIMIT);
  }, [allStaff, search]);

  return { staffList, isLoading, search, setSearch };
}

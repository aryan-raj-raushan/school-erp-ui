'use client';

import { useEffect } from 'react';
import { useClassRestricted } from './useClassRestricted';
import type { FilterField } from '@/components/ui';

const SESSION_KEY = 'academic_year_id';

/**
 * Teachers only work in the running session, so their filter bars drop the
 * academic-year field and stay on the current year.
 */
export function useSessionFilter(
  fields: FilterField[],
  values: Record<string, string | undefined>,
  onChange: (next: Record<string, string | undefined>) => void,
): FilterField[] {
  const isClassRestricted = useClassRestricted();
  const session = fields.find((field) => field.type === 'select' && field.key === SESSION_KEY);
  const options = session?.type === 'select' ? session.options : [];
  const currentYearId = options.find((option) => option.isCurrent)?.value;
  const isFixed = isClassRestricted && (!!currentYearId || options.length === 0);
  const selected = values[SESSION_KEY];

  useEffect(() => {
    if (isFixed && currentYearId && selected !== currentYearId) onChange({ [SESSION_KEY]: currentYearId });
  }, [isFixed, currentYearId, selected, onChange]);

  return isFixed ? fields.filter((field) => field !== session) : fields;
}

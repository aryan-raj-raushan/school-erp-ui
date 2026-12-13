import type { FilterOption } from '@/components/ui';

interface SessionYear {
  id: string;
  name: string;
  is_current?: boolean;
}

/** Academic years as filter options, with the running one marked. */
export function sessionOptions(years: ReadonlyArray<SessionYear>): FilterOption[] {
  return years.map((y) => ({
    value: y.id,
    label: `${y.name}${y.is_current ? ' (Current)' : ''}`,
    isCurrent: y.is_current,
  }));
}

"use client";

import { useEffect } from "react";
import { useClassRestricted } from "@/hooks/useClassRestricted";

export interface SessionPickerProps {
  years: ReadonlyArray<{ id: string; is_current?: boolean }>;
  value: string | undefined;
  /** Omit when the record keeps the year it was saved with. */
  onChange?: (yearId: string) => void;
  /** The academic-year field. */
  children: React.ReactNode;
}

/**
 * Wraps an academic-year field. Teachers only work in the running session, so
 * for them the current year is filled in and the field is not shown.
 */
export function SessionPicker({ years, value, onChange, children }: SessionPickerProps) {
  const isClassRestricted = useClassRestricted();
  const currentYearId = years.find((y) => y.is_current)?.id;
  const isFixed = isClassRestricted && (!!currentYearId || years.length === 0);

  useEffect(() => {
    if (isFixed && currentYearId && value !== currentYearId) onChange?.(currentYearId);
  }, [isFixed, currentYearId, value, onChange]);

  return isFixed ? null : <>{children}</>;
}

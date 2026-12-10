'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { BottomSheet } from './action-sheet';
import { DialogSurface } from './dialog-surface';
import { useIsMobileSync } from '@/hooks/useIsMobileSync';

interface ResponsiveBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  maxHeight?: string;
  /** Children bring their own padding (form bodies with a footer bar). */
  flush?: boolean;
}

export { useIsMobileSync as useIsMobile } from '@/hooks/useIsMobileSync';

export function ResponsiveBottomSheet({
  isOpen,
  onClose,
  title,
  children,
  className,
  maxHeight = '90dvh',
  flush = false,
}: ResponsiveBottomSheetProps) {
  const isMobile = useIsMobileSync();

  // Phones share the native-style BottomSheet so every sheet locks the page
  // behind it and keeps its content inside the sheet's own scroll area.
  if (isMobile) {
    return (
      <BottomSheet isOpen={isOpen} onClose={onClose} title={title} maxHeight={maxHeight} flush>
        <div data-sheet-pad={flush ? undefined : ''} className={cn(!flush && 'px-4 py-4', className)}>
          {children}
        </div>
      </BottomSheet>
    );
  }

  if (!isOpen) return null;

  return (
    <DialogSurface onClose={onClose} title={title} className={className}>
      {children}
    </DialogSurface>
  );
}

// For use with dropdowns - wraps select/dropdown content
export function ResponsiveDropdownContainer({
  isOpen,
  onClose,
  title,
  children,
  className,
}: Omit<ResponsiveBottomSheetProps, 'maxHeight'>) {
  return (
    <ResponsiveBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxHeight="70dvh"
      className={className}
    >
      {children}
    </ResponsiveBottomSheet>
  );
}

// For use with modals - wraps modal content
export function ResponsiveModalContainer({
  isOpen,
  onClose,
  title,
  children,
  className,
}: ResponsiveBottomSheetProps) {
  return (
    <ResponsiveBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxHeight="90dvh"
      className={className}
    >
      {children}
    </ResponsiveBottomSheet>
  );
}

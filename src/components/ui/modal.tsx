'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { BottomSheet } from './action-sheet';
import { DialogSurface } from './dialog-surface';
import { useIsMobileSync } from '@/hooks/useIsMobileSync';

interface ModalProps {
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  className?: string;
}

const sizeMap = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-6xl',
};

export function ModalBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-4 py-4 sm:px-6 sm:py-5', className)} {...props} />;
}

export function ModalFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-wrap justify-end gap-2 sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t border-border/40', className)}
      {...props}
    />
  );
}

export function Modal({ onClose, title, size = 'lg', children, className }: ModalProps) {
  const isMobile = useIsMobileSync();

  if (isMobile) {
    return (
      <BottomSheet isOpen onClose={onClose} title={title} maxHeight="90dvh" flush>
        {children}
      </BottomSheet>
    );
  }

  return (
    <DialogSurface onClose={onClose} title={title} className={cn(sizeMap[size], className)}>
      {children}
    </DialogSurface>
  );
}

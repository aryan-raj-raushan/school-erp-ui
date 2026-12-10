"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBackLayer } from "@/hooks/useBackLayer";
import { useDialogBehavior } from "./use-dialog-behavior";

export interface DialogSurfaceProps {
  onClose: () => void;
  title?: string;
  description?: React.ReactNode;
  /** Width and other panel overrides, e.g. `sm:max-w-2xl`. */
  className?: string;
  children: React.ReactNode;
  role?: "dialog" | "alertdialog";
  zIndexClassName?: string;
}

/**
 * Centered desktop dialog shared by Modal, ResponsiveModalContainer and
 * ConfirmDialog: solid surface, header that stays put while the body
 * scrolls, focus trap, scroll lock and stacked-Escape handling.
 */
export function DialogSurface({
  onClose,
  title,
  description,
  className,
  children,
  role = "dialog",
  zIndexClassName = "z-50",
}: DialogSurfaceProps) {
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();
  useBackLayer(true, onClose);
  useDialogBehavior(true, onClose, panelRef);

  return createPortal(
    <motion.div
      className={cn("fixed inset-0 flex items-center justify-center p-4 safe-overlay", zIndexClassName)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    >
      <div className="absolute inset-0 bg-neutral-950/45 backdrop-blur-[6px]" onClick={onClose} aria-hidden />
      <motion.div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-popover text-popover-foreground shadow-[0_24px_64px_-16px_rgba(15,23,42,0.35)] outline-none ring-1 ring-black/[0.03] dark:ring-white/[0.06] sm:max-w-lg",
          className,
        )}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.8 }}
      >
        {title && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/50 bg-muted/20 px-5 py-4">
            <div className="min-w-0">
              <h2 id={titleId} className="truncate text-base font-semibold tracking-tight text-foreground">
                {title}
              </h2>
              {description && (
                <div id={descriptionId} className="mt-0.5 text-sm text-muted-foreground">
                  {description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-1.5 -mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

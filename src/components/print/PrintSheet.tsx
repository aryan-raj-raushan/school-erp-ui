"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";

interface PrintSheetProps {
  children: ReactNode;
  orientation?: "portrait" | "landscape";
}

/**
 * Print-only content: invisible on screen, and the only thing printed while
 * mounted (see PRINT SHEET in globals.css). Render one at a time.
 */
export function PrintSheet({ children, orientation = "portrait" }: PrintSheetProps) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div data-print-sheet>
      <style>{`@page { size: A4 ${orientation}; margin: 10mm; }`}</style>
      {children}
    </div>,
    document.body,
  );
}

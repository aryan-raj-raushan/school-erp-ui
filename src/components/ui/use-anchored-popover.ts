"use client";

import * as React from "react";

const VIEWPORT_MARGIN = 8;
const GAP = 6;

export interface AnchoredPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "bottom" | "top";
}

interface AnchoredPopoverOptions {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  popoverRef: React.RefObject<HTMLElement | null>;
  /** Fixed popover width; defaults to the anchor's width. */
  width?: number;
  minWidth?: number;
  preferredHeight: number;
}

/**
 * Positions a portaled popover against its trigger: opens below, flips above
 * when there is more room there, stays inside the viewport, follows scroll
 * and resize, and closes on outside click or Escape without the Escape
 * reaching an enclosing dialog.
 */
export function useAnchoredPopover({
  open,
  onClose,
  anchorRef,
  popoverRef,
  width,
  minWidth = 0,
  preferredHeight,
}: AnchoredPopoverOptions): AnchoredPosition | null {
  const [position, setPosition] = React.useState<AnchoredPosition | null>(null);
  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  });

  React.useLayoutEffect(() => {
    if (!open) return;
    function update() {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      const panelWidth = Math.min(Math.max(width ?? rect.width, minWidth), window.innerWidth - VIEWPORT_MARGIN * 2);
      const spaceBelow = window.innerHeight - rect.bottom - GAP - VIEWPORT_MARGIN;
      const spaceAbove = rect.top - GAP - VIEWPORT_MARGIN;
      const placement = spaceBelow >= Math.min(preferredHeight, 240) || spaceBelow >= spaceAbove ? "bottom" : "top";
      const maxHeight = Math.max(160, Math.min(preferredHeight, placement === "bottom" ? spaceBelow : spaceAbove));
      const left = Math.min(Math.max(rect.left, VIEWPORT_MARGIN), window.innerWidth - panelWidth - VIEWPORT_MARGIN);
      const top = placement === "bottom" ? rect.bottom + GAP : rect.top - GAP;
      setPosition({ top, left, width: panelWidth, maxHeight, placement });
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, anchorRef, width, minWidth, preferredHeight]);

  React.useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      onCloseRef.current();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onCloseRef.current();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, anchorRef, popoverRef]);

  return open ? position : null;
}

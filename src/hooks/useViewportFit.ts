'use client';

import { useLayoutEffect, useRef, useState } from 'react';

interface ViewportFitOptions {
  minWidth?: number;
  minHeight?: number;
  bottomGap?: number;
}

export function useViewportFit<T extends HTMLElement>({
  minWidth = 896,
  minHeight = 600,
  bottomGap = 20,
}: ViewportFitOptions = {}) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scroller = el.closest('main') ?? document.documentElement;

    // Width comes from the element itself, not the viewport, so an open sidebar on a laptop counts.
    const measure = () => {
      if (el.clientWidth < minWidth) {
        setHeight(null);
        return;
      }
      const box = scroller.getBoundingClientRect();
      const offset = el.getBoundingClientRect().top - box.top + scroller.scrollTop;
      setHeight(Math.max(minHeight, Math.floor(box.height - offset - bottomGap)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(el);
    // The route wrapper slides in with a transform, so the first measurement is offset until it settles.
    scroller.addEventListener('animationend', measure);
    return () => {
      observer.disconnect();
      scroller.removeEventListener('animationend', measure);
    };
  }, [minWidth, minHeight, bottomGap]);

  return { ref, style: height != null ? { height } : undefined };
}

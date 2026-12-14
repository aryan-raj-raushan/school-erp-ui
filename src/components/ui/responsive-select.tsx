'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, inputBase } from './form';
import { ResponsiveDropdownContainer, useIsMobile } from './responsive-bottom-sheet';
import { useAnchoredPopover } from './use-anchored-popover';

const SEARCH_THRESHOLD = 8;

interface SelectItem {
  value: string;
  label: string;
  isPlaceholder?: boolean;
}

interface OptionListProps {
  items: ReadonlyArray<SelectItem>;
  value: string;
  onSelect: (value: string) => void;
  touch?: boolean;
}

function OptionList({ items, value, onSelect, touch = false }: OptionListProps) {
  const [query, setQuery] = useState('');
  const searchable = items.filter((item) => !item.isPlaceholder).length > SEARCH_THRESHOLD;
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? items.filter((item) => !item.isPlaceholder && item.label.toLowerCase().includes(term)) : items;
  }, [items, query]);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, items.findIndex((item) => item.value === value)));
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const clampedIndex = Math.min(activeIndex, Math.max(visible.length - 1, 0));

  useEffect(() => {
    if (touch) return;
    (searchRef.current ?? listRef.current)?.focus({ preventScroll: true });
  }, [touch]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${clampedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [clampedIndex]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(Math.min(clampedIndex + 1, visible.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(Math.max(clampedIndex - 1, 0));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(visible.length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = visible[clampedIndex];
      if (item) onSelect(item.value);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col" onKeyDown={onKeyDown}>
      {searchable && (
        <div className={cn('flex items-center gap-2 border-b border-border/60 px-3', touch ? 'mb-2 rounded-xl border bg-muted/30' : '')}>
          <Search size={14} className="shrink-0 text-muted-foreground" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search…"
            className={cn('w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground', touch ? 'h-11' : 'h-10')}
          />
        </div>
      )}
      <div
        ref={listRef}
        tabIndex={searchable ? -1 : 0}
        className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none', touch ? 'space-y-1' : 'p-1')}
      >
        {visible.length === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            {query ? 'No matches' : 'No options available'}
          </div>
        ) : (
          visible.map((item, index) => {
            const selected = item.value === value;
            const active = !touch && index === clampedIndex;
            return (
              <button
                key={`${item.value}-${index}`}
                type="button"
                role="option"
                aria-selected={selected}
                data-index={index}
                tabIndex={-1}
                onMouseEnter={() => !touch && setActiveIndex(index)}
                onClick={() => onSelect(item.value)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 text-left text-sm transition-colors',
                  touch ? 'min-h-12 rounded-xl px-4 py-3 active:bg-muted' : 'rounded-lg px-2.5 py-2',
                  active && 'bg-accent text-accent-foreground',
                  touch && selected && 'bg-primary/10',
                  item.isPlaceholder ? 'text-muted-foreground' : 'text-foreground',
                  selected && !item.isPlaceholder && 'font-medium',
                )}
              >
                <span className="truncate">{item.label}</span>
                {selected && <Check size={15} className="shrink-0 text-primary" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

type SelectWidth = 'full' | 'auto' | 'xs' | 'sm' | 'md';

const widthMap: Record<SelectWidth, string> = {
  full: 'w-full',
  auto: 'w-auto max-w-full',
  xs: 'w-20 max-w-full',
  sm: 'w-32 max-w-full',
  md: 'w-48 max-w-full',
};

interface ResponsiveSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  width?: SelectWidth;
  options?: ReadonlyArray<{ value: string; label: string }>;
  customPlaceholder?: string;
}

/**
 * A drop-in replacement for the design system's `Select` that never renders
 * a native browser dropdown — a custom popover listbox on desktop, a bottom
 * sheet on mobile. A real (visually hidden) `<select>` is always mounted as
 * the source of truth, so this stays compatible with any form library
 * (react-hook-form's `register()` included) that reads/writes a field
 * through a ref rather than a controlled `value`. The custom UI reads from,
 * and writes back to, that same underlying element.
 */
export const ResponsiveSelect = React.forwardRef<
  HTMLSelectElement,
  ResponsiveSelectProps
>(
  (
    {
      label,
      error,
      hint,
      width = 'full',
      options = [],
      customPlaceholder,
      className,
      disabled,
      ...props
    },
    forwardedRef,
  ) => {
    const isMobile = useIsMobile();
    const [isOpen, setIsOpen] = useState(false);
    const selectRef = useRef<HTMLSelectElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);
    const [displayValue, setDisplayValue] = useState('');

    // Re-sync after every render so this reflects both user interaction and
    // programmatic changes (e.g. react-hook-form's reset()/setValue()).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
      setDisplayValue(selectRef.current?.value ?? '');
    });

    // react-hook-form's setValue() writes select.value without re-rendering this component, so the
    // effect above never sees it; mirror direct value writes into the visible label as well.
    useLayoutEffect(() => {
      const node = selectRef.current;
      if (!node) return;
      const own = Object.getOwnPropertyDescriptor(node, 'value');
      const base = own ?? Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')!;
      Object.defineProperty(node, 'value', {
        configurable: true,
        get: () => base.get!.call(node),
        set: (next: string) => {
          base.set!.call(node, next);
          setDisplayValue(base.get!.call(node));
        },
      });
      return () => {
        if (own) Object.defineProperty(node, 'value', own);
        else delete (node as { value?: string }).value;
      };
    }, []);

    const closeList = React.useCallback(() => setIsOpen(false), []);
    const position = useAnchoredPopover({
      open: isOpen && !isMobile && !disabled,
      onClose: closeList,
      anchorRef: triggerRef,
      popoverRef,
      minWidth: 200,
      preferredHeight: 320,
    });

    function setRefs(node: HTMLSelectElement | null) {
      selectRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) {
        (forwardedRef as React.MutableRefObject<HTMLSelectElement | null>).current = node;
      }
    }

    function selectValue(val: string) {
      const select = selectRef.current;
      if (!select) return;
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLSelectElement.prototype,
        'value',
      )?.set;
      nativeSetter?.call(select, val);
      select.dispatchEvent(new Event('change', { bubbles: true }));
      setIsOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }

    function onTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
      if (disabled || isOpen) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setIsOpen(true);
      }
    }

    const listItems: ReadonlyArray<SelectItem> = customPlaceholder
      ? [{ value: '', label: customPlaceholder, isPlaceholder: true }, ...options]
      : options;

    const selectedLabel =
      options.find((opt) => opt.value === displayValue)?.label ||
      customPlaceholder ||
      'Select...';

    return (
      <div className={cn('relative', widthMap[width], className)}>
        {label && <label className="block text-sm font-medium mb-2">{label}</label>}

        {/* Always mounted — the single source of truth for value/ref/form wiring */}
        <Select
          ref={setRefs}
          error={error}
          width={width}
          disabled={disabled}
          className="sr-only absolute pointer-events-none"
          {...props}
        >
          <option value="">{customPlaceholder || 'Select...'}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <button
          type="button"
          ref={triggerRef}
          onClick={() => !disabled && (isMobile ? setIsOpen(true) : setIsOpen((p) => !p))}
          onKeyDown={onTriggerKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={cn(
            inputBase,
            'w-full flex items-center justify-between gap-2 cursor-pointer text-left hover:border-foreground/20',
            isOpen && !isMobile && 'border-primary ring-2 ring-ring/30',
            error && 'border-destructive focus:ring-destructive/40',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          <span className={cn('truncate', displayValue === '' && 'text-muted-foreground')}>
            {selectedLabel}
          </span>
          <ChevronDown
            size={15}
            className={cn(
              'shrink-0 text-muted-foreground transition-transform duration-200',
              isOpen && !isMobile && 'rotate-180 text-foreground',
            )}
          />
        </button>

        {position && createPortal(
          <motion.div
            ref={popoverRef}
            role="listbox"
            className="fixed z-[1200] flex flex-col overflow-hidden rounded-xl border border-border/70 bg-popover text-popover-foreground shadow-[0_16px_40px_-12px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.03] dark:ring-white/[0.06]"
            style={{
              top: position.top,
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
              transformOrigin: position.placement === 'bottom' ? 'top' : 'bottom',
              translateY: position.placement === 'top' ? '-100%' : 0,
            }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
          >
            <OptionList items={listItems} value={displayValue} onSelect={selectValue} />
          </motion.div>,
          document.body,
        )}

        {isMobile && (
          <ResponsiveDropdownContainer isOpen={isOpen} onClose={() => setIsOpen(false)} title={label ?? customPlaceholder}>
            <OptionList items={listItems} value={displayValue} onSelect={selectValue} touch />
          </ResponsiveDropdownContainer>
        )}

        {error && <p className="text-sm text-destructive mt-1">{error}</p>}
        {hint && !error && <p className="text-sm text-muted-foreground mt-1">{hint}</p>}
      </div>
    );
  },
);

ResponsiveSelect.displayName = 'ResponsiveSelect';

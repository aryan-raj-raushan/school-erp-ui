"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import { Calendar } from "./calendar";
import { inputBase } from "./form";
import { useIsMobile, ResponsiveDropdownContainer } from "./responsive-bottom-sheet";
import { useAnchoredPopover } from "./use-anchored-popover";

function parseISODate(value?: string): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export interface DatePickerProps {
  /** ISO date string ("YYYY-MM-DD") — same shape a native `<input type="date">` uses. */
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  className?: string;
  /** "default" matches form inputs (h-11); "compact" matches filter-bar chips (h-9); "bare" sits inside a field shell. */
  size?: "default" | "compact" | "bare";
  invalid?: boolean;
}

/**
 * Drop-in replacement for `<input type="date">` — a compact trigger button
 * that opens the `Calendar` component (popover on desktop, bottom sheet on
 * mobile). Works with plain ISO date strings so it swaps in anywhere a
 * native date input was used.
 */
export function DatePicker({
  value,
  onChange,
  placeholder = "Select date",
  minDate,
  maxDate,
  disabled,
  className,
  size = "default",
  invalid,
}: DatePickerProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);
  const close = React.useCallback(() => setIsOpen(false), []);
  const position = useAnchoredPopover({
    open: isOpen && !isMobile,
    onClose: close,
    anchorRef: triggerRef,
    popoverRef,
    width: 304,
    preferredHeight: 380,
  });

  const selectedDate = parseISODate(value);

  function handleSelect(date: Date) {
    onChange(toISODate(date));
    setIsOpen(false);
  }

  const calendar = (
    <Calendar selected={selectedDate} onSelect={handleSelect} minDate={minDate} maxDate={maxDate} />
  );

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        ref={triggerRef}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((p) => !p)}
        className={cn(
          size === "compact"
            ? "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-input bg-transparent px-4 text-[0.8rem] font-medium outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50"
            : size === "bare"
              ? "flex h-7 items-center gap-2 bg-transparent text-base text-foreground outline-none"
              : cn(inputBase, "flex items-center gap-2"),
          isOpen && !isMobile && size !== "bare" && "border-primary ring-2 ring-ring/30",
          invalid && size !== "bare" && "border-destructive bg-destructive/5 focus:border-destructive focus:ring-destructive/40",
          "w-full text-left",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <CalendarIcon size={size === "compact" ? 13 : 14} className="shrink-0 text-muted-foreground" />
        <span className={cn("truncate", !selectedDate && "text-muted-foreground")}>
          {selectedDate ? formatDate(selectedDate) : placeholder}
        </span>
      </button>

      {position && createPortal(
        <motion.div
          ref={popoverRef}
          role="dialog"
          className="fixed z-[1200] rounded-2xl border border-border/70 bg-popover p-3 text-popover-foreground shadow-[0_16px_40px_-12px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.03] dark:ring-white/[0.06]"
          style={{
            top: position.top,
            left: position.left,
            width: position.width,
            transformOrigin: position.placement === "bottom" ? "top" : "bottom",
            translateY: position.placement === "top" ? "-100%" : 0,
          }}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
        >
          {calendar}
        </motion.div>,
        document.body,
      )}

      {isMobile && (
        <ResponsiveDropdownContainer isOpen={isOpen} onClose={() => setIsOpen(false)} title={placeholder}>
          <div className="flex justify-center">{calendar}</div>
        </ResponsiveDropdownContainer>
      )}
    </div>
  );
}

function nativeValue(): PropertyDescriptor {
  return Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;
}

type DateInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  pickerSize?: DatePickerProps["size"];
  invalid?: boolean;
};

/**
 * `<input type="date">` replacement for form fields. A visually hidden native input stays the
 * source of truth, so `register()` spreads, `reset()`/`setValue()` and plain `value`/`onChange`
 * props keep working exactly as they did with the native date input.
 */
export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(function DateInput(
  { value, defaultValue, min, max, disabled, placeholder, className, pickerSize, invalid, ...inputProps },
  ref,
) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [uncontrolledValue, setUncontrolledValue] = React.useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value ?? "") : uncontrolledValue;

  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  const attach = React.useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (!node) return;
    setUncontrolledValue(node.value);
    // react-hook-form's reset()/setValue() write node.value directly without events; mirror those writes into the picker.
    const own = Object.getOwnPropertyDescriptor(node, "value") ?? nativeValue();
    Object.defineProperty(node, "value", {
      configurable: true,
      get: () => own.get!.call(node),
      set: (next: string) => {
        own.set!.call(node, next);
        setUncontrolledValue(next ?? "");
      },
    });
  }, []);

  function handleChange(next: string) {
    const node = inputRef.current;
    if (!node) return;
    // The prototype setter bypasses React's value tracker so the dispatched event reaches onChange.
    nativeValue().set!.call(node, next);
    setUncontrolledValue(next);
    node.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return (
    <div className={className}>
      <DatePicker
        value={current}
        onChange={handleChange}
        placeholder={placeholder}
        minDate={parseISODate(typeof min === "string" ? min : undefined)}
        maxDate={parseISODate(typeof max === "string" ? max : undefined)}
        disabled={disabled}
        size={pickerSize}
        invalid={invalid}
      />
      <input
        ref={attach}
        type="text"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        disabled={disabled}
        {...(value !== undefined ? { value: value ?? "" } : { defaultValue })}
        {...inputProps}
      />
    </div>
  );
});

"use client";

import { cn } from "@/lib/utils";

interface OptionCardProps {
  title: string;
  description: string;
  checked: boolean;
  onSelect: () => void;
}

/** One choice of a radio group, shown as a card. */
export function OptionCard({ title, description, checked, onSelect }: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-left",
        checked ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
      )}
    >
      <span className="block text-sm font-semibold">{title}</span>
      <span className="block text-xs text-muted-foreground">{description}</span>
    </button>
  );
}

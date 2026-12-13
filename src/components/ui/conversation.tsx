"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ConversationLayoutProps {
  list: React.ReactNode;
  children: React.ReactNode;
  /** On phones only one side fits: the list, or the conversation once one is open. */
  isOpen: boolean;
  className?: string;
}

export function ConversationLayout({ list, children, isOpen, className }: ConversationLayoutProps) {
  return (
    <div className={cn("flex min-h-0 overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className={cn("w-full overflow-y-auto md:w-80 md:shrink-0 md:border-r md:border-border", isOpen && "hidden md:block")}>
        {list}
      </div>
      <div className={cn("min-w-0 flex-1 flex-col", isOpen ? "flex" : "hidden md:flex")}>{children}</div>
    </div>
  );
}

interface ConversationListItemProps {
  title: string;
  subtitle: string;
  preview: string | null;
  time: string;
  unread: boolean;
  selected: boolean;
  badge?: React.ReactNode;
  onSelect: () => void;
}

export function ConversationListItem({
  title,
  subtitle,
  preview,
  time,
  unread,
  selected,
  badge,
  onSelect,
}: ConversationListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col gap-0.5 border-b border-border/60 px-4 py-3 text-left hover:bg-muted/50",
        selected && "bg-primary/5",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className={cn("truncate text-sm", unread ? "font-bold" : "font-semibold")}>{title}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{time}</span>
      </span>
      <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
      <span className="flex items-center justify-between gap-2">
        <span className={cn("truncate text-sm", !unread && "text-muted-foreground")}>{preview}</span>
        {badge}
      </span>
    </button>
  );
}

interface MessageBubbleProps {
  mine: boolean;
  sender: string | null;
  time: string;
  children: React.ReactNode;
}

export function MessageBubble({ mine, sender, time, children }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        "max-w-[85%] rounded-2xl px-3.5 py-2 sm:max-w-[70%]",
        mine ? "self-end bg-primary/10" : "self-start bg-muted",
      )}
    >
      {sender && <p className="text-xs font-semibold text-muted-foreground">{sender}</p>}
      <p className="whitespace-pre-line break-words text-sm">{children}</p>
      <p className="text-right text-[11px] text-muted-foreground">{time}</p>
    </div>
  );
}

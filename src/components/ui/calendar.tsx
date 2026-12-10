"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const YEARS_PER_PAGE = 12;
const GRID_CELLS = 42;

type CalendarView = "days" | "months" | "years";

function isSameDay(a?: Date, b?: Date) {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export interface CalendarProps {
  selected?: Date;
  onSelect?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
}

const navButton =
  "flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-30";

/**
 * Dependency-free date grid with day, month and year views. Controlled via
 * `selected`/`onSelect` so it drops into any form, popover or sheet.
 */
export function Calendar({ selected, onSelect, minDate, maxDate, className }: CalendarProps) {
  const [viewDate, setViewDate] = React.useState(() => selected ?? new Date());
  const [view, setView] = React.useState<CalendarView>("days");
  const selectedTime = selected?.getTime();
  const [syncedTime, setSyncedTime] = React.useState(selectedTime);
  if (selectedTime !== syncedTime) {
    setSyncedTime(selectedTime);
    if (selected) setViewDate(selected);
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const today = startOfDay(new Date());
  const min = minDate ? startOfDay(minDate) : undefined;
  const max = maxDate ? startOfDay(maxDate) : undefined;

  const isDayDisabled = (date: Date) => (!!min && date < min) || (!!max && date > max);
  const isMonthDisabled = (y: number, m: number) =>
    (!!min && new Date(y, m + 1, 0) < min) || (!!max && new Date(y, m, 1) > max);
  const isYearDisabled = (y: number) => (!!min && y < min.getFullYear()) || (!!max && y > max.getFullYear());

  const firstWeekday = new Date(year, month, 1).getDay();
  const days = Array.from({ length: GRID_CELLS }, (_, i) => new Date(year, month, i - firstWeekday + 1));
  const pageStart = year - (year % YEARS_PER_PAGE);
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => pageStart + i);

  function shift(direction: 1 | -1) {
    if (view === "days") setViewDate(new Date(year, month + direction, 1));
    else if (view === "months") setViewDate(new Date(year + direction, month, 1));
    else setViewDate(new Date(year + direction * YEARS_PER_PAGE, month, 1));
  }

  const canGoBack =
    view === "days"
      ? !isMonthDisabled(year, month - 1)
      : view === "months"
        ? !isYearDisabled(year - 1)
        : !isYearDisabled(pageStart - 1);
  const canGoForward =
    view === "days"
      ? !isMonthDisabled(year, month + 1)
      : view === "months"
        ? !isYearDisabled(year + 1)
        : !isYearDisabled(pageStart + YEARS_PER_PAGE);

  const caption =
    view === "days"
      ? `${MONTH_NAMES[month]} ${year}`
      : view === "months"
        ? String(year)
        : `${pageStart} – ${pageStart + YEARS_PER_PAGE - 1}`;

  return (
    <div className={cn("w-[17.5rem] select-none", className)}>
      <div className="mb-3 flex items-center justify-between gap-1">
        <button type="button" onClick={() => shift(-1)} disabled={!canGoBack} className={navButton} aria-label="Previous">
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => setView(view === "days" ? "months" : "years")}
          disabled={view === "years"}
          className="rounded-full px-3 py-1 text-sm font-semibold tracking-tight text-foreground transition-colors hover:bg-muted disabled:pointer-events-none"
        >
          {caption}
        </button>
        <button type="button" onClick={() => shift(1)} disabled={!canGoForward} className={navButton} aria-label="Next">
          <ChevronRight size={16} />
        </button>
      </div>

      {view === "days" && (
        <>
          <div className="grid grid-cols-7">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-1.5 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5">
            {days.map((date) => {
              const outside = date.getMonth() !== month;
              const disabled = isDayDisabled(date);
              const isSelected = isSameDay(date, selected);
              const isToday = isSameDay(date, today);
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect?.(date)}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  className={cn(
                    "relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    isSelected
                      ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                      : cn("hover:bg-muted", outside ? "text-muted-foreground/45" : "text-foreground"),
                    isToday && !isSelected && "font-semibold text-primary",
                    disabled && "pointer-events-none opacity-25",
                  )}
                >
                  {date.getDate()}
                  {isToday && !isSelected && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />}
                </button>
              );
            })}
          </div>
          {!isDayDisabled(today) && (
            <div className="mt-2 flex justify-end border-t border-border/50 pt-2">
              <button
                type="button"
                onClick={() => onSelect?.(today)}
                className="rounded-full px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                Today
              </button>
            </div>
          )}
        </>
      )}

      {view === "months" && (
        <div className="grid grid-cols-3 gap-2">
          {MONTHS.map((name, index) => {
            const isCurrent = selected?.getFullYear() === year && selected.getMonth() === index;
            return (
              <button
                key={name}
                type="button"
                disabled={isMonthDisabled(year, index)}
                onClick={() => {
                  setViewDate(new Date(year, index, 1));
                  setView("days");
                }}
                className={cn(
                  "h-11 rounded-xl text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-30",
                  isCurrent ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}

      {view === "years" && (
        <div className="grid grid-cols-3 gap-2">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              disabled={isYearDisabled(y)}
              onClick={() => {
                setViewDate(new Date(y, month, 1));
                setView("months");
              }}
              className={cn(
                "h-11 rounded-xl text-sm font-medium tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-30",
                selected?.getFullYear() === y ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
                y === today.getFullYear() && selected?.getFullYear() !== y && "text-primary",
              )}
            >
              {y}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

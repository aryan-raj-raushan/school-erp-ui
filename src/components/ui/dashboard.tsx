"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CalendarClock, CircleCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useViewportFit } from "@/hooks/useViewportFit";
import { Skeleton } from "./skeleton";
import { PullToRefresh } from "./pull-to-refresh";
import { SegmentedControl } from "./segmented-control";
import { DASH_ACCENT_CLASSES } from "@/constants/dashboard.constants";
import type {
  DashAction,
  DashAgendaItem,
  DashBarRow,
  DashMetric,
  DashSegment,
  DashStat,
  DashStatTone,
  DashTrendPoint,
} from "@/types/dashboard.types";

// Layout follows the dashboard's own width (the `dash` container) rather than the viewport, because the
// desktop sidebar takes 76–272px. At 56rem (896px) and wider it becomes a 12-column bento locked to screen height.
const DASH_FIT_WIDTH = 896;

const SURFACE = "rounded-[22px] border border-[var(--dash-border)] bg-[var(--dash-card)] shadow-[0_1px_2px_rgb(0_0_0/0.04)]";
const OVERLINE = "text-[11px] font-medium uppercase tracking-wide text-muted-foreground";

export function DashboardShell({
  children,
  onRefresh,
  bottomGap,
}: {
  children: React.ReactNode;
  onRefresh?: () => Promise<unknown> | void;
  bottomGap?: number;
}) {
  const { ref, style } = useViewportFit<HTMLDivElement>({ minWidth: DASH_FIT_WIDTH, bottomGap });
  const content = (
    <div
      ref={ref}
      style={style}
      className="@container/dash mx-auto flex w-full max-w-[1680px] flex-col gap-3 pt-3 pb-6 @4xl/dash:pb-0 short:gap-2.5"
    >
      {children}
    </div>
  );
  return onRefresh ? <PullToRefresh onRefresh={onRefresh}>{content}</PullToRefresh> : content;
}

export function DashboardTopBar({
  overline,
  title,
  children,
}: {
  overline: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex shrink-0 items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="min-h-4 truncate text-xs font-medium text-muted-foreground">{overline}</p>
        <h1 className="min-h-7 truncate text-xl font-semibold tracking-tight sm:min-h-8 sm:text-2xl @4xl/dash:min-h-9 @4xl/dash:text-[28px] @4xl/dash:leading-9 short:min-h-8 short:text-2xl">
          {title}
        </h1>
      </div>
      {children && <div className="hidden shrink-0 items-center gap-2 md:flex">{children}</div>}
    </header>
  );
}

const STAT_TONE: Record<DashStatTone, string> = {
  default: "",
  warn: "text-amber-600 dark:text-amber-400",
  danger: "text-rose-600 dark:text-rose-400",
  info: "text-sky-600 dark:text-sky-400",
};

const STAT_DOT: Record<DashStatTone, string> = {
  default: "hidden",
  warn: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-sky-500",
};

export function StatStrip({ stats }: { stats: DashStat[] }) {
  return (
    <div
      className={cn(
        SURFACE,
        "grid shrink-0 snap-x auto-cols-[minmax(8.5rem,1fr)] grid-flow-col overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      {stats.map((stat) => {
        const tone = stat.tone ?? "default";
        return (
          <Link
            key={stat.key}
            href={stat.href}
            className="group relative flex min-w-0 snap-start flex-col gap-0.5 border-r border-[var(--dash-border)] px-4 py-3 transition-colors last:border-r-0 hover:bg-muted/50 short:py-2.5"
          >
            <span className={cn("flex items-center gap-1.5", OVERLINE)}>
              <i className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STAT_DOT[tone])} />
              <span className="truncate">{stat.label}</span>
            </span>
            <span className={cn("truncate text-xl font-semibold tabular-nums leading-7", STAT_TONE[tone])}>
              {stat.value}
            </span>
            {stat.sub && <span className="truncate text-[11px] text-muted-foreground short:hidden">{stat.sub}</span>}
            <ArrowUpRight
              size={14}
              className="absolute right-3 top-3 hidden text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 md:block"
            />
          </Link>
        );
      })}
    </div>
  );
}

export function BentoGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 @2xl/dash:grid-flow-row-dense @2xl/dash:grid-cols-2",
        "@4xl/dash:min-h-0 @4xl/dash:flex-1 @4xl/dash:grid-cols-12 @4xl/dash:grid-rows-2 short:gap-2.5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Panel({
  title,
  icon: Icon,
  href,
  action,
  className,
  bodyClassName,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  href?: string;
  action?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(SURFACE, "@container flex min-h-0 min-w-0 flex-col p-4 short:p-3.5", className)}>
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2 short:mb-2">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          {Icon && <Icon size={15} className="shrink-0 text-muted-foreground" />}
          <span className="truncate">{title}</span>
        </h2>
        {action}
        {href && (
          <Link
            href={href}
            aria-label={`Open ${title}`}
            className="-my-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>
      <div className={cn("flex min-h-0 flex-1 flex-col", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PanelEmpty({ text, icon: Icon = CircleCheck }: { text: string; icon?: LucideIcon }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-muted-foreground @4xl/dash:py-2">
      <Icon size={22} className="opacity-50" />
      <p className="text-xs">{text}</p>
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className={cn("mb-2", OVERLINE)}>{children}</p>;
}

export function RingGauge({
  percent,
  value,
  caption,
  className,
  color = "#10b981",
}: {
  percent: number | null;
  value: string;
  caption: string;
  className?: string;
  color?: string;
}) {
  const box = 100;
  const stroke = 10;
  const r = (box - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, percent ?? 0));
  return (
    <div className={cn("relative aspect-square w-24 shrink-0", className)}>
      <svg viewBox={`0 0 ${box} ${box}`} className="h-full w-full -rotate-90">
        <circle cx={box / 2} cy={box / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={box / 2}
          cy={box / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-semibold tabular-nums leading-none">{value}</span>
        <span className="mt-1 max-w-[80%] truncate text-[10px] text-muted-foreground">{caption}</span>
      </div>
    </div>
  );
}

export function HalfGauge({ percent, value, caption }: { percent: number; value: string; caption: string }) {
  const width = 156;
  const stroke = 12;
  const r = (width - stroke) / 2;
  const height = r + stroke;
  const c = Math.PI * r;
  const pct = Math.max(0, Math.min(100, percent));
  const arc = `M ${stroke / 2} ${r + stroke / 2} A ${r} ${r} 0 0 1 ${width - stroke / 2} ${r + stroke / 2}`;
  return (
    <div className="relative w-36 shrink-0 @[20rem]:w-[156px] short:w-32">
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full">
        <path d={arc} fill="none" stroke="var(--muted)" strokeWidth={stroke} strokeLinecap="round" />
        <path
          d={arc}
          fill="none"
          stroke="#10b981"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-2xl font-semibold tabular-nums leading-none">{value}</span>
        <span className="mt-1 text-[10px] text-muted-foreground">{caption}</span>
      </div>
    </div>
  );
}

export function SegmentBar({ segments, format = (n: number) => n.toLocaleString("en-IN") }: { segments: DashSegment[]; format?: (n: number) => string }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  return (
    <div className="flex w-full flex-col gap-2.5">
      <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {total > 0 &&
          segments.map((s) => (
            <div
              key={s.label}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{ width: `${(s.value / total) * 100}%`, background: s.color }}
            />
          ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5 text-xs">
            <i className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="capitalize text-muted-foreground">{s.label}</span>
            <span className="font-semibold tabular-nums">{format(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const METRIC_TONE = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  indigo: "bg-indigo-500",
} as const;

export function MetricList({ metrics }: { metrics: DashMetric[] }) {
  return (
    <dl className="flex w-full min-w-0 flex-1 flex-col justify-center divide-y divide-[var(--dash-border)]">
      {metrics.map((m) => (
        <div key={m.label} className="flex items-center justify-between gap-3 py-1.5 short:py-1">
          <dt className="flex items-center gap-2 text-xs text-muted-foreground">
            {m.tone && <i className={cn("h-2 w-2 rounded-full", METRIC_TONE[m.tone])} />}
            {m.label}
          </dt>
          <dd className="truncate text-sm font-semibold tabular-nums">{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MetricRow({ metrics }: { metrics: DashMetric[] }) {
  return (
    <div className="grid shrink-0 grid-cols-3 gap-2 border-t border-[var(--dash-border)] pt-3 short:pt-2">
      {metrics.map((m) => (
        <div key={m.label} className="min-w-0">
          <p className="truncate text-[11px] text-muted-foreground">{m.label}</p>
          <p className="truncate text-sm font-semibold tabular-nums">{m.value}</p>
        </div>
      ))}
    </div>
  );
}

const fmtDefault = (n: number) => n.toLocaleString("en-IN");

function ChartTooltip({
  active,
  payload,
  label,
  format = fmtDefault,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
  format?: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-1.5">
          <i className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold tabular-nums">{format(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

const AXIS_TICK = { fontSize: 10, fill: "var(--muted-foreground)" };

function ChartBox({ children }: { children: React.ReactElement }) {
  return (
    <div className="h-44 min-w-0 sm:h-52 @4xl/dash:h-auto @4xl/dash:min-h-[96px] @4xl/dash:flex-1">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export function WeekBars({ data }: { data: DashTrendPoint[] }) {
  const rows = data.map((d) => ({ label: d.label, Present: d.present, Absent: d.absent }));
  return (
    <ChartBox>
      <BarChart data={rows} margin={{ top: 4, right: 0, left: -18, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} minTickGap={4} />
        <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltip />} />
        <Bar dataKey="Present" stackId="a" fill="#10b981" />
        <Bar dataKey="Absent" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartBox>
  );
}

export function ColumnChart({
  rows,
  name,
  format,
}: {
  rows: DashBarRow[];
  name: string;
  /** Formats y-axis ticks and tooltip values (defaults to en-IN grouping). */
  format?: (n: number) => string;
}) {
  const data = rows.map((r) => ({ label: r.label, [name]: r.value }));
  return (
    <ChartBox>
      <BarChart data={data} margin={{ top: 4, right: 0, left: format ? -8 : -18, bottom: 0 }} barCategoryGap="22%">
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} minTickGap={6} />
        <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} tickFormatter={format} />
        <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltip format={format} />} />
        <Bar dataKey={name} fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ChartBox>
  );
}

export function ActionGrid({ actions, className }: { actions: DashAction[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-3 gap-1.5 @md:grid-cols-6", className)}>
      {actions.map((a) => (
        <Link
          key={a.label}
          href={a.href}
          className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-colors hover:bg-muted/60 active:scale-[0.97] short:py-1.5"
        >
          <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl short:h-9 short:w-9", DASH_ACCENT_CLASSES[a.accent])}>
            <a.icon size={18} />
          </span>
          <span className="w-full truncate text-[11px] font-medium leading-tight">{a.label}</span>
        </Link>
      ))}
    </div>
  );
}

function DateTile({ iso, accent }: { iso: string | null; accent: DashAgendaItem["accent"] }) {
  const tile = cn("flex h-11 w-11 shrink-0 rounded-xl short:h-10 short:w-10", DASH_ACCENT_CLASSES[accent]);
  if (!iso) {
    return (
      <span className={cn(tile, "items-center justify-center")}>
        <CalendarClock size={17} />
      </span>
    );
  }
  const date = new Date(iso);
  return (
    <span className={cn(tile, "flex-col items-center justify-center leading-none")}>
      <span className="text-[9px] font-semibold uppercase">{date.toLocaleDateString("en-IN", { month: "short" })}</span>
      <span className="mt-0.5 text-base font-bold tabular-nums">{date.getDate()}</span>
    </span>
  );
}

export function AgendaList({ items, emptyText }: { items: DashAgendaItem[]; emptyText: string }) {
  if (items.length === 0) return <PanelEmpty text={emptyText} />;
  return (
    <ul className="-mx-1 grid min-h-0 flex-1 auto-rows-min content-start gap-1 overflow-y-auto px-1 [scrollbar-width:thin] @xl:grid-cols-2 @xl:gap-x-3">
      {items.map((item) => (
        <li key={`${item.tag}-${item.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-muted/50">
          <DateTile iso={item.date} accent={item.accent} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{item.title}</p>
            <p className="truncate text-[11px] text-muted-foreground">{item.tag}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export interface AgendaTab<T extends string> {
  value: T;
  label: string;
  items: DashAgendaItem[];
  emptyText: string;
}

export function AgendaTabs<T extends string>({ tabs }: { tabs: AgendaTab<T>[] }) {
  const [active, setActive] = React.useState<T>(tabs[0].value);
  const current = tabs.find((t) => t.value === active) ?? tabs[0];
  return (
    <>
      <SegmentedControl
        ariaLabel="Agenda"
        options={tabs.map((t) => ({ value: t.value, label: t.label }))}
        value={active}
        onChange={setActive}
        className="mb-2 shrink-0 [&_button]:text-xs @4xl/dash:[&_button]:h-8"
      />
      <AgendaList items={current.items} emptyText={current.emptyText} />
    </>
  );
}

export function DashboardError({ message }: { message: string }) {
  return (
    <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
      <AlertCircle size={18} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function DashboardSkeleton() {
  const block = "h-56 rounded-[22px] @4xl/dash:h-auto";
  return (
    <>
      <Skeleton className="h-[76px] shrink-0 rounded-[22px]" />
      <div className="grid grid-cols-1 gap-3 @2xl/dash:grid-cols-2 @4xl/dash:min-h-0 @4xl/dash:flex-1 @4xl/dash:grid-cols-12 @4xl/dash:grid-rows-2">
        <Skeleton className={cn(block, "@2xl/dash:col-span-2 @4xl/dash:col-span-5")} />
        <Skeleton className={cn(block, "@4xl/dash:col-span-4")} />
        <Skeleton className={cn(block, "@4xl/dash:col-span-3 @4xl/dash:row-span-2")} />
        <Skeleton className={cn(block, "@4xl/dash:col-span-5")} />
        <Skeleton className={cn(block, "@4xl/dash:col-span-4")} />
      </div>
    </>
  );
}

"use client";

/**
 * RSSB Chart: a bar, line or donut chart drawn in plain SVG on the RSSB chart tokens, with a title,
 * a one-line text summary, a legend, a tooltip on hover and keyboard focus, and a "View as table"
 * toggle that swaps the plot for the same numbers in a Table.
 *
 *   bar    vertical columns (default), horizontal bars (orientation="horizontal", or "auto", the
 *          default: horizontal when the category names would collide under the columns, as on a
 *          phone), grouped when there are several series, or stacked (stacked). Bars are at most
 *          24 thick with a 4 rounded data end, square on the baseline; touching bars and stacked
 *          segments are 2 apart. Horizontal bars put each name above its bar and the value at the tip.
 *   line   one or more series over time: 2 lines, an end dot, a crosshair on hover, an optional
 *          wash under each line (area). With up to four series and room at the end, each line is
 *          named at its end as well as in the legend.
 *   donut  parts of one whole: a ring with 2 gaps between segments, the total in the centre and a
 *          legend that gives each part's value and share, so nothing depends on colour.
 *
 * Colour: series take the categorical slots in order (bg-chart-1 ... bg-chart-8), or the sequential
 * steps (palette="sequential", ordered groups), or a status colour per series or datum (success,
 * warning, error, neutral). Text never takes a series colour. Past four series in stacked bars and
 * donuts, segments also get a pattern; past four lines, dashes (patterns forces either on or off).
 *
 * Gridlines are border-default, the baseline border-soft, tick labels label-sm text-muted. Plot
 * height comes from size: chart-sm-height (160), chart-md-height (240, the default) or
 * chart-lg-height (320). Horizontal bars grow with their rows instead.
 *
 * Accessibility: a figure named by the title, described by the summary. The marks are one Tab stop:
 * arrow keys move between them (left and right through categories, up and down through series),
 * Home and End jump to the ends, and each mark is read as "March, Employer share: RWF 412,000,000".
 * The tooltip opens on hover and on focus. Moving to the next mark (pointer or arrow keys) keeps the
 * one tooltip and glides it there: its place and size ease over duration-fast and the new figures
 * fade in (Tooltip's useGlide); after the pointer has left for longer than GLIDE_CLOSE_DELAY it
 * closes, and focus leaving the plot closes it at once. "View as table" shows every number in a
 * Table. Under prefers-reduced-motion nothing moves: the tooltip appears at the new place.
 *
 * Measured from Untitled UI's line, bar and pie charts (reference/untitledui/components-line-bar-charts,
 * components-pie-charts): a 240 plot, 12 tick labels in a tertiary grey with no axis lines,
 * horizontal gridlines only, the legend at the top, a 2 line, bars up to 32 (16 on a phone) with a
 * rounded top, a pie 240 across with the legend beside it. AlignUI v1.2 has no chart. RSSB: bars
 * capped at 24, 4 radius (radius-sm), the legend under the title, a summary line and the table
 * toggle (accessibility), patterns past four series.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper, and the RSSB Button, Icon, Skeleton, EmptyState, Table, Popover and Tooltip (the glide)
 * beside this file.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { Icon, type IconName } from "./icon";
import { Popover, PopoverAnchor, PopoverContent } from "./popover";
import { Skeleton, SkeletonGroup } from "./skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { glideTransition, useGlide, useGlideTarget } from "./tooltip";

/** bar (default): compare amounts across categories. line: change over time. donut: the parts of one whole. */
export type ChartVariant = "bar" | "line" | "donut";
/** Plot height: sm (160) under a StatCard figure, md (240, the default) in a dashboard card, lg (320) the one chart of a report. */
export type ChartSize = "sm" | "md" | "lg";
/** bar only. auto (default): horizontal when the category names would collide under the columns. */
export type ChartOrientation = "auto" | "vertical" | "horizontal";
/** categorical (default): one hue per series, in order. sequential: one indigo hue from least to most, for ordered groups (up to five). */
export type ChartPalette = "categorical" | "sequential";
/** A series colour: a categorical slot ("1" to "8"), a sequential step ("sequential-1" to "sequential-5") or a status. */
export type ChartColour =
  | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8"
  | "sequential-1" | "sequential-2" | "sequential-3" | "sequential-4" | "sequential-5"
  | "success" | "warning" | "error" | "neutral";
/** ready (default) draws the chart; loading draws a Skeleton of the plot; empty draws the empty slot. */
export type ChartState = "ready" | "loading" | "empty";
/** How values are written in labels, the tooltip and the table: number (412,300), compact (412.3K) or percent (41.2%). Axis ticks are compact from 10,000. */
export type ChartValueFormat = "number" | "compact" | "percent";

/** One series: the key its values use in each datum, its name, and optionally its colour and a status icon for the legend. */
export type ChartSeries = {
  key: string;
  label: string;
  colour?: ChartColour;
  icon?: IconName;
};
/** One category (a month, a province) or, for a donut, one part, with a value per series key. A donut part may set its own colour and icon. */
export type ChartDatum = {
  label: string;
  values: Record<string, number | null>;
  colour?: ChartColour;
  icon?: IconName;
  /** How this category changed, as words and a tone: { label: "+12% on October", tone: "success" }. Shown as a Badge beside the title in the tooltip (and read in the point's name). */
  change?: ChartChange;
};

/** A change shown beside a point's figure: the words carry it; the tone backs them up. */
export type ChartChange = { label: string; tone: "success" | "warning" | "error" | "neutral" };

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs: the tooltip surface,
 * its text and edge (the series colours are marks with their own "Shown on" notes).
 */
const colours: Record<ChartVariant, { bg: string; fg: string; border: string }> = {
  bar: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  line: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  donut: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
};

/** Tokens of the parts, for the docs and chart.test.mjs. */
const parts = {
  title: "text-primary",
  summary: "text-secondary",
  tick: "text-muted",
  value: "text-secondary",
  legend: "text-secondary",
  legendValue: "text-primary",
  grid: "stroke-[color:var(--rssb-border-default)]",
  baseline: "stroke-[color:var(--rssb-border-soft)]",
  crosshair: "stroke-[color:var(--rssb-border-strong)]",
  focus: "stroke-[color:var(--rssb-border-focus)]",
  gap: "stroke-[color:var(--rssb-bg-surface)]",
  centreValue: "text-primary",
  centreLabel: "text-secondary",
};

const FILL: Record<ChartColour, string> = {
  "1": "fill-[color:var(--rssb-bg-chart-1)]",
  "2": "fill-[color:var(--rssb-bg-chart-2)]",
  "3": "fill-[color:var(--rssb-bg-chart-3)]",
  "4": "fill-[color:var(--rssb-bg-chart-4)]",
  "5": "fill-[color:var(--rssb-bg-chart-5)]",
  "6": "fill-[color:var(--rssb-bg-chart-6)]",
  "7": "fill-[color:var(--rssb-bg-chart-7)]",
  "8": "fill-[color:var(--rssb-bg-chart-8)]",
  "sequential-1": "fill-[color:var(--rssb-bg-chart-sequential-1)]",
  "sequential-2": "fill-[color:var(--rssb-bg-chart-sequential-2)]",
  "sequential-3": "fill-[color:var(--rssb-bg-chart-sequential-3)]",
  "sequential-4": "fill-[color:var(--rssb-bg-chart-sequential-4)]",
  "sequential-5": "fill-[color:var(--rssb-bg-chart-sequential-5)]",
  success: "fill-[color:var(--rssb-bg-chart-success)]",
  warning: "fill-[color:var(--rssb-bg-chart-warning)]",
  error: "fill-[color:var(--rssb-bg-chart-error)]",
  neutral: "fill-[color:var(--rssb-bg-chart-neutral)]",
};
const STROKE: Record<ChartColour, string> = {
  "1": "stroke-[color:var(--rssb-bg-chart-1)]",
  "2": "stroke-[color:var(--rssb-bg-chart-2)]",
  "3": "stroke-[color:var(--rssb-bg-chart-3)]",
  "4": "stroke-[color:var(--rssb-bg-chart-4)]",
  "5": "stroke-[color:var(--rssb-bg-chart-5)]",
  "6": "stroke-[color:var(--rssb-bg-chart-6)]",
  "7": "stroke-[color:var(--rssb-bg-chart-7)]",
  "8": "stroke-[color:var(--rssb-bg-chart-8)]",
  "sequential-1": "stroke-[color:var(--rssb-bg-chart-sequential-1)]",
  "sequential-2": "stroke-[color:var(--rssb-bg-chart-sequential-2)]",
  "sequential-3": "stroke-[color:var(--rssb-bg-chart-sequential-3)]",
  "sequential-4": "stroke-[color:var(--rssb-bg-chart-sequential-4)]",
  "sequential-5": "stroke-[color:var(--rssb-bg-chart-sequential-5)]",
  success: "stroke-[color:var(--rssb-bg-chart-success)]",
  warning: "stroke-[color:var(--rssb-bg-chart-warning)]",
  error: "stroke-[color:var(--rssb-bg-chart-error)]",
  neutral: "stroke-[color:var(--rssb-bg-chart-neutral)]",
};

const heights: Record<ChartSize, string> = { sm: "h-chart-sm-height", md: "h-chart-md-height", lg: "h-chart-lg-height" };
const sizes: Record<ChartSize, string> = { sm: "size-chart-sm-height", md: "size-chart-md-height", lg: "size-chart-lg-height" };

/** Every word the chart shows or announces, from the translation files. */
export type ChartText = {
  /** The toggle while the chart shows: "View as table". */
  viewTable: string;
  /** The toggle while the table shows: "View as chart". */
  viewChart: string;
  /** The centre label of a donut and the total row of stacked bars: "Total". */
  total: string;
  /** The share column of a donut's table: "Share". */
  share: string;
  /** Read while loading: "Loading chart". */
  loading: string;
  /** The title of the default empty state: "No data for this period". */
  empty: string;
  /** Read after the summary, once, so keyboard users know how to move: "Use the arrow keys to move between values." */
  keys: string;
};

export const defaultChartText: ChartText = {
  viewTable: "View as table",
  viewChart: "View as chart",
  total: "Total",
  share: "Share",
  loading: "Loading chart",
  empty: "No data for this period",
  keys: "Use the arrow keys to move between values.",
};

export type ChartProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> & {
  /** bar (default), line or donut. */
  variant?: ChartVariant;
  /** Plot height: sm (160), md (240, the default) or lg (320). Horizontal bars grow with their rows. */
  size?: ChartSize;
  /** What the chart shows, sentence case: "Monthly contributions". Names the figure and the table. */
  title: string;
  /** The heading level of the title. Default h2; h3 inside a section of a page with its own h2. */
  titleAs?: "h2" | "h3" | "h4";
  /** Hide the title and summary visually (they are still read): when a StatCard above already names the chart. */
  hideTitle?: boolean;
  /** Show the title, keep the summary for screen readers only: a chart that is the content of a dashboard card, its title the card's title. The title and "View as table" then share one 36 row, as a TableToolbar's title row, so the card lines up with a table card beside it. */
  hideSummary?: boolean;
  /** One sentence with the point of the chart, shown under the title and read with it: "Contributions rose 18% from January to December, highest in December." */
  summary: string;
  /** The categories (or donut parts) in order, each with a value per series key. Values are 0 or more; null is no value. */
  data: ChartDatum[];
  /** The series, in order; each takes the next colour unless it sets its own. A donut has one. */
  series: ChartSeries[];
  /** The header of the category column in the table view: "Month", "Province". */
  categoryLabel: string;
  /** bar only: auto (default), vertical or horizontal. */
  orientation?: ChartOrientation;
  /** bar only: stack the series in one bar per category (the default with several series is grouped). */
  stacked?: boolean;
  /** line only: a light wash of the series colour under each line. */
  area?: boolean;
  /** categorical (default) or sequential (one hue, least to most, up to five series or parts). */
  palette?: ChartPalette;
  /** Patterns on segments (stacked bars, donut) and dashes on lines, on top of colour. Default: on past four series. */
  patterns?: boolean;
  /** Show the legend. Default: with two or more series, and always for a donut. */
  legend?: boolean;
  /** How values are written: number (default), compact or percent. */
  valueFormat?: ChartValueFormat;
  /** Written before every value: "RWF" gives "RWF 412,300". */
  unit?: string;
  /** line only: where the value axis starts, in the chart's units (80 for 80%). Default 0. Only for a rate that lives in a narrow band (a delivery rate of 89 to 97%); counts and amounts start at 0. The axis still reaches the lowest value, and the ticks are recomputed from here. A bar's length is its value, so bars always start at 0: on a bar or donut chart this is a type error. */
  yMin?: number;
  /** line only: the least the value axis reaches, in the chart's units (100 for 100%). Default: the highest value, rounded up to a tick. The axis still reaches the highest value. A type error on a bar or donut chart. */
  yMax?: number;
  /** Locale for numbers. Default en-US. */
  locale?: string;
  /** donut only: the centre figure. Default: the sum of the parts, formatted. */
  total?: React.ReactNode;
  /** donut only: the label under the centre figure. Default text.total. */
  totalLabel?: React.ReactNode;
  /** chart (default) or table: which view shows first. */
  defaultView?: "chart" | "table";
  /** ready (default), loading or empty. With no data the chart is empty too. */
  state?: ChartState;
  /** What shows when the chart is empty: an EmptyState size sm with an RSSB illustration. Default: an EmptyState with text.empty. */
  empty?: React.ReactNode;
  /** Translated words; any left out stay English. */
  text?: Partial<ChartText>;
  /** Pinning: a click on a point, or Enter or Space on the focused point, opens the detail pop-over (Popover wash) anchored on it, holding what this returns for the point (PopoverHeader, PopoverBody with the same figures, PopoverFooter with one action). Escape or a press outside closes it and focus returns to the point. "View as table" stays the full keyboard route. */
  details?: (datum: ChartDatum, index: number) => React.ReactNode;
};

/* ---------------------------------------------------------------------------------------------- */
/* Helpers                                                                                         */

type Mark = { c: number; s: number };
const CHAR = 7; // estimated width of a label-sm character (12 DM Sans medium)
const textWidth = (s: string) => s.length * CHAR;
const BAR_MAX = 24;
const RADIUS = 4;
const GAP = 2;

/** Round ticks from min (0 unless yMin moves it) to at least max: the first tick is at or below min, the last at or above max. */
function niceTicks(max: number, count: number, min = 0) {
  if (!(max > min)) return min === 0 ? [0, 1] : [min, min + 1];
  const raw = (max - min) / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  const bottom = Math.floor(min / step + 1e-9) * step;
  const top = Math.ceil(max / step - 1e-9) * step;
  const out: number[] = [];
  for (let i = 0; bottom + i * step <= top + step / 2; i++) out.push(Number((bottom + i * step).toPrecision(12)));
  return out;
}

function useFormat(locale: string, valueFormat: ChartValueFormat, unit?: string) {
  return React.useMemo(() => {
    const full = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
    const wrap = (s: string) => (valueFormat === "percent" ? `${s}%` : unit ? `${unit} ${s}` : s);
    return {
      value: (n: number) => wrap(valueFormat === "compact" ? compact.format(n) : full.format(n)),
      table: (n: number) => wrap(full.format(n)),
      tick: (n: number, max: number) => (valueFormat === "percent" ? `${full.format(n)}%` : max >= 10000 ? compact.format(n) : full.format(n)),
      share: (n: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n)}%`,
    };
  }, [locale, valueFormat, unit]);
}

/** A bar from the baseline with a rounded data end. dir: up (vertical) or right (horizontal). */
function barPath(x: number, y: number, w: number, h: number, dir: "up" | "right", rounded: boolean) {
  if (w <= 0 || h <= 0) return "";
  const r = rounded ? Math.min(RADIUS, dir === "up" ? w / 2 : h / 2, dir === "up" ? h : w) : 0;
  if (dir === "up") {
    // baseline at y + h
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }
  // baseline at x
  return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
}

function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  // gaps of GAP across, at both radii
  const p1 = GAP / 2 / r1;
  const p0 = GAP / 2 / r0;
  const s1 = a0 + p1, e1 = a1 - p1, s0 = a0 + p0, e0 = a1 - p0;
  if (e1 <= s1 || e0 <= s0) return "";
  const pt = (r: number, a: number) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  const large1 = e1 - s1 > Math.PI ? 1 : 0;
  const large0 = e0 - s0 > Math.PI ? 1 : 0;
  return `M${pt(r1, s1)}A${r1},${r1} 0 ${large1} 1 ${pt(r1, e1)}L${pt(r0, e0)}A${r0},${r0} 0 ${large0} 0 ${pt(r0, s0)}Z`;
}

/* Pattern kinds by series index; 0 is solid. Lines in the surface colour over the series fill. */
const PATTERNS = ["none", "rotate(45)", "rotate(135)", "dots", "rotate(0)", "rotate(90)", "cross", "rotate(45) wide"] as const;
const DASHES = [undefined, undefined, undefined, undefined, "6 4", "2 3", "8 3 2 3", "1 4"];

function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [box, setBox] = React.useState({ width: 0, height: 0 });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => setBox({ width: Math.floor(el.clientWidth), height: Math.floor(el.clientHeight) });
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

/* ---------------------------------------------------------------------------------------------- */
/* Legend and tooltip (shared parts)                                                               */

export type ChartLegendItem = { label: string; colour: ChartColour; icon?: IconName; pattern?: string; dash?: string; value?: string; share?: string };

/** The swatch of a series: a square (bars, donut) or a short line (line), with its pattern or dash. Decorative. */
function Swatch({ colour, pattern, dash, line }: { colour: ChartColour; pattern?: string; dash?: string; line?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" width={line ? 16 : 12} height={12} viewBox={line ? "0 0 16 12" : "0 0 12 12"} className="shrink-0">
      {line ? (
        <line x1={1} y1={6} x2={15} y2={6} strokeWidth={2} strokeLinecap="round" strokeDasharray={dash} className={STROKE[colour]} />
      ) : (
        <>
          <rect width={12} height={12} rx={RADIUS / 2} className={FILL[colour]} />
          {pattern ? <rect width={12} height={12} rx={RADIUS / 2} fill={`url(#${pattern})`} /> : null}
        </>
      )}
    </svg>
  );
}

export type ChartLegendProps = React.HTMLAttributes<HTMLUListElement> & {
  /** The series (or donut parts) in chart order, each with its colour; for a donut also its value and share. */
  items: ChartLegendItem[];
  /** Draw line keys (a line chart) instead of squares. */
  line?: boolean;
  /** One item per row with its value and share at the end (the donut legend). */
  stacked?: boolean;
};

/** The legend: a swatch, the name and, for a donut, the value and share of each series. Text never takes the series colour. */
export function ChartLegend({ items, line, stacked, className, ...props }: ChartLegendProps) {
  return (
    <ul data-part="legend" {...props} className={cn("m-0 flex list-none p-0", stacked ? "flex-col gap-8" : "flex-wrap gap-x-16 gap-y-8", className)}>
      {items.map((it) => (
        <li key={it.label} data-part="legend-item" className={cn("flex min-w-0 items-center gap-8 text-caption-regular", parts.legend)}>
          <Swatch colour={it.colour} pattern={it.pattern} dash={it.dash} line={line} />
          {it.icon ? <Icon name={it.icon} size={16} className="shrink-0 text-icon-default" /> : null}
          <span className={cn("min-w-0 break-words", stacked && "flex-1")}>{it.label}</span>
          {it.value !== undefined ? <span className={cn("tabular-nums text-caption-medium", parts.legendValue)}>{it.value}</span> : null}
          {it.share !== undefined ? <span className="w-48 shrink-0 text-end tabular-nums">{it.share}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export type ChartTooltipRow = { label: string; value: string; colour?: ChartColour; pattern?: string; dash?: string; line?: boolean; active?: boolean };
export type ChartTooltipProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The category (or part) the tooltip is about. */
  title: string;
  /** How it changed: a Badge beside the title, in its tone ("+12% on October"). */
  change?: ChartChange;
  /** One row per series: swatch, name, value. */
  rows: ChartTooltipRow[];
  /** A total row under the rows (stacked bars). */
  total?: { label: string; value: string };
};

/** The tooltip card: bg-raised with a border-default edge and shadow-float, the Tooltip's surface, with one row per series. Hidden from screen readers: the focused mark's name says the same.
 *  With glideKey (the Chart sets it: the category and series it shows), the card keeps an explicit size that follows its content, so moving to the next mark glides it there (place and size ease over duration-fast, the new figures fade in; nothing moves under reduced motion). */
export const ChartTooltip = React.forwardRef<HTMLDivElement, ChartTooltipProps & { glideKey?: string }>(function ChartTooltip({ title, change, rows, total, glideKey, className, style, ...props }, ref) {
  const glide = useGlide(glideKey ?? null);
  const gliding = glideKey !== undefined;
  return (
    <div
      ref={(el) => {
        glide.frameRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      aria-hidden="true"
      data-part="tooltip"
      data-glide={gliding ? "" : undefined}
      {...props}
      style={gliding ? { ...style, ...glide.style } : style}
      className={cn(
        "pointer-events-none rounded-md border font-sans text-caption-regular shadow-float",
        gliding ? cn("overflow-hidden", glideTransition) : undefined,
        colours.bar.bg,
        colours.bar.fg,
        colours.bar.border,
        className,
      )}
    >
      <div
        ref={(el) => {
          glide.contentRef.current = el;
        }}
        data-part="tooltip-content"
        className="flex w-max max-w-menu-max-width flex-col gap-4 px-12 py-8"
      >
        <span className="flex items-center justify-between gap-12 whitespace-nowrap text-caption-medium">
          {title}
          {change ? (
            <Badge data-part="change" variant={change.tone} size="sm">
              {change.label}
            </Badge>
          ) : null}
        </span>
        {rows.map((r) => (
          <span key={r.label} data-part="tooltip-row" className="flex items-center gap-8 whitespace-nowrap">
            {r.colour ? <Swatch colour={r.colour} pattern={r.pattern} dash={r.dash} line={r.line} /> : null}
            <span className={cn("flex-1", r.active ? parts.title : parts.summary)}>{r.label}</span>
            <span className="ms-12 tabular-nums text-caption-medium">{r.value}</span>
          </span>
        ))}
        {total ? (
          <span className="flex items-center gap-8 whitespace-nowrap border-0 border-t border-solid border-default pt-4">
            <span className={cn("flex-1", parts.summary)}>{total.label}</span>
            <span className="ms-12 tabular-nums text-caption-medium">{total.value}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
});

/* ---------------------------------------------------------------------------------------------- */
/* Chart                                                                                           */

/**
 * The props a Chart is called with: ChartProps, with yMin and yMax allowed on a line chart only. On a
 * bar (or donut) chart they are a type error: a bar's length is its value, so its axis starts at 0.
 */
export type ChartCallProps = Omit<ChartProps, "variant" | "yMin" | "yMax"> &
  ({ variant: "line"; yMin?: number; yMax?: number } | { variant?: "bar" | "donut"; yMin?: never; yMax?: never }) &
  React.RefAttributes<HTMLElement>;

/** A bar, line or donut chart with a title, summary, legend, tooltip and a table view. */
export const Chart = React.forwardRef<HTMLElement, ChartProps>(function Chart(
  {
    variant = "bar",
    size = "md",
    title,
    titleAs: Heading = "h2",
    hideTitle = false,
    hideSummary = false,
    summary,
    data,
    series,
    categoryLabel,
    orientation = "auto",
    stacked = false,
    area = false,
    palette = "categorical",
    patterns: patternsProp,
    legend: legendProp,
    valueFormat = "number",
    unit,
    yMin,
    yMax,
    locale = "en-US",
    total,
    totalLabel,
    defaultView = "chart",
    state = "ready",
    empty,
    text: textProp,
    details,
    className,
    ...props
  },
  ref,
) {
  const words = { ...defaultChartText, ...textProp };
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `${uid}-title`;
  const summaryId = `${uid}-summary`;
  const keysId = `${uid}-keys`;
  const [view, setView] = React.useState<"chart" | "table">(defaultView);
  const fmt = useFormat(locale, valueFormat, unit);
  const donut = variant === "donut";
  const isEmpty = state === "empty" || data.length === 0 || series.length === 0;

  // Colours: donut parts by datum; everything else by series.
  const colourAt = (i: number, own?: ChartColour): ChartColour => own ?? (palette === "sequential" ? (`sequential-${Math.min(i + 1, 5)}` as ChartColour) : (String((i % 8) + 1) as ChartColour));
  const seriesColours = series.map((s, i) => colourAt(i, s.colour));
  const partColours = data.map((d, i) => colourAt(i, d.colour));
  const count = donut ? data.length : series.length;
  const patternsOn = patternsProp ?? count > 4;
  const usesPatterns = patternsOn && (donut || (variant === "bar" && (stacked || series.length > 1)));
  const patternId = (i: number) => (usesPatterns && PATTERNS[i % PATTERNS.length] !== "none" ? `${uid}-pattern-${i % PATTERNS.length}` : undefined);
  const dashAt = (i: number) => (variant === "line" && patternsOn ? (DASHES[i] ?? (i > 0 ? ["6 4", "2 3", "8 3 2 3"][i % 3] : undefined)) : undefined);

  const showLegend = legendProp ?? (donut || series.length > 1);
  const donutTotal = donut ? data.reduce((a, d) => a + (d.values[series[0]?.key] ?? 0), 0) : 0;
  const legendItems: ChartLegendItem[] = donut
    ? data.map((d, i) => {
        const v = d.values[series[0]?.key] ?? 0;
        return { label: d.label, colour: partColours[i], icon: d.icon, pattern: patternId(i), value: fmt.value(v), share: fmt.share(donutTotal ? (v / donutTotal) * 100 : 0) };
      })
    : series.map((s, i) => ({ label: s.label, colour: seriesColours[i], icon: s.icon, pattern: patternId(i), dash: dashAt(i) }));

  const header = (
    <div
      data-part="header"
      className={cn("flex flex-wrap gap-x-16 gap-y-8", hideTitle ? "justify-end" : "justify-between", hideSummary && !hideTitle ? "min-h-control-sm-height items-center" : "items-start")}
    >
      <div className={hideTitle ? "sr-only" : "flex min-w-0 flex-1 flex-col gap-4"}>
        <Heading id={titleId} data-part="title" className={cn("m-0 break-words text-content-bold", parts.title)}>
          {title}
        </Heading>
        <p id={summaryId} data-part="summary" className={cn("m-0 break-words text-caption-regular", parts.summary, hideSummary && "sr-only")}>
          {summary}
        </p>
      </div>
      {state === "ready" && !isEmpty ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          leadingIcon={view === "chart" ? "menu" : "chart"}
          onClick={() => setView((v) => (v === "chart" ? "table" : "chart"))}
          data-part="view-toggle"
          aria-controls={`${uid}-body`}
        >
          {view === "chart" ? words.viewTable : words.viewChart}
        </Button>
      ) : null}
    </div>
  );

  let body: React.ReactNode;
  if (state === "loading") {
    body = (
      <SkeletonGroup label={words.loading} data-part="loading" className="flex flex-col gap-16">
        {donut ? (
          <div className="flex flex-wrap items-center gap-24">
            <Skeleton shape="circle" className={sizes[size]} />
            <div className="flex min-w-0 flex-1 flex-col gap-8">
              <Skeleton textStyle="caption-regular" className="w-1/2" />
              <Skeleton textStyle="caption-regular" className="w-2/5" />
              <Skeleton textStyle="caption-regular" className="w-1/3" />
            </div>
          </div>
        ) : (
          <>
            <Skeleton textStyle="caption-regular" className="w-1/3" />
            <Skeleton shape="block" className={cn("w-full", heights[size])} />
          </>
        )}
      </SkeletonGroup>
    );
  } else if (isEmpty) {
    body = (
      <div data-part="empty" className={cn("flex items-center justify-center", size === "sm" ? "min-h-chart-sm-height" : "min-h-chart-md-height")}>
        {empty ?? <EmptyState size="sm" icon="chart" title={words.empty} titleAs={Heading === "h2" ? "h3" : "h4"} />}
      </div>
    );
  } else if (view === "table") {
    body = <ChartTable {...{ title, data, series, categoryLabel, donut, stacked, fmt, words, donutTotal }} />;
  } else {
    body = (
      <>
        {showLegend && !donut ? <ChartLegend items={legendItems} line={variant === "line"} /> : null}
        <Plot
          {...{ variant, size, data, series, orientation, stacked, area, fmt, words, titleId, summaryId, keysId, uid, seriesColours, partColours, patternId, dashAt, donutTotal, legendItems, showLegend, total, totalLabel, details, yMin, yMax }}
        />
      </>
    );
  }

  return (
    <figure
      ref={ref}
      {...props}
      data-rssb="chart"
      data-variant={variant}
      aria-labelledby={titleId}
      className={cn("m-0 flex min-w-0 flex-col gap-16 font-sans", className)}
    >
      {header}
      <span id={keysId} className="sr-only">
        {words.keys}
      </span>
      {usesPatterns ? (
        <svg aria-hidden="true" focusable="false" width={0} height={0} className="absolute">
          <defs>
            {PATTERNS.map((kind, i) =>
              kind === "none" ? null : (
                <pattern key={kind} id={`${uid}-pattern-${i}`} patternUnits="userSpaceOnUse" width={kind.includes("wide") ? 8 : 5} height={kind.includes("wide") ? 8 : 5} patternTransform={kind.startsWith("rotate") ? kind.split(" ")[0] : undefined}>
                  {kind === "dots" ? (
                    <circle cx={2.5} cy={2.5} r={1} className={cn(parts.gap, "fill-[color:var(--rssb-bg-surface)]")} />
                  ) : kind === "cross" ? (
                    <path d="M0,2.5H5M2.5,0V5" strokeWidth={1} className={parts.gap} />
                  ) : (
                    <line x1={0} y1={0} x2={0} y2={kind.includes("wide") ? 8 : 5} strokeWidth={kind.includes("wide") ? 3 : 1.5} className={parts.gap} />
                  )}
                </pattern>
              ),
            )}
          </defs>
        </svg>
      ) : null}
      <div id={`${uid}-body`} data-part="body" className="flex min-w-0 flex-col gap-16">
        {body}
      </div>
    </figure>
  );
}) as React.ForwardRefExoticComponent<ChartCallProps>;

/* ---------------------------------------------------------------------------------------------- */
/* Table view                                                                                      */

function ChartTable({
  title,
  data,
  series,
  categoryLabel,
  donut,
  stacked,
  fmt,
  words,
  donutTotal,
}: {
  title: string;
  data: ChartDatum[];
  series: ChartSeries[];
  categoryLabel: string;
  donut: boolean;
  stacked: boolean;
  fmt: ReturnType<typeof useFormat>;
  words: ChartText;
  donutTotal: number;
}) {
  const showTotal = stacked && series.length > 1;
  return (
    <div data-part="table">
      <Table density="compact">
        <TableCaption visuallyHidden>{title}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{categoryLabel}</TableHead>
            {series.map((s) => (
              <TableHead key={s.key} align="end">
                {s.label}
              </TableHead>
            ))}
            {donut ? <TableHead align="end">{words.share}</TableHead> : null}
            {showTotal ? <TableHead align="end">{words.total}</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((d) => {
            const sum = series.reduce((a, s) => a + (d.values[s.key] ?? 0), 0);
            return (
              <TableRow key={d.label}>
                <TableCell primary>{d.label}</TableCell>
                {series.map((s) => (
                  <TableCell key={s.key} align="end" className="tabular-nums">
                    {d.values[s.key] == null ? "–" : fmt.table(d.values[s.key] as number)}
                  </TableCell>
                ))}
                {donut ? (
                  <TableCell align="end" className="tabular-nums">
                    {fmt.share(donutTotal ? ((d.values[series[0].key] ?? 0) / donutTotal) * 100 : 0)}
                  </TableCell>
                ) : null}
                {showTotal ? (
                  <TableCell align="end" className="tabular-nums">
                    {fmt.table(sum)}
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Plot                                                                                            */

type PlotProps = {
  variant: ChartVariant;
  size: ChartSize;
  data: ChartDatum[];
  series: ChartSeries[];
  orientation: ChartOrientation;
  stacked: boolean;
  area: boolean;
  fmt: ReturnType<typeof useFormat>;
  words: ChartText;
  titleId: string;
  summaryId: string;
  keysId: string;
  uid: string;
  seriesColours: ChartColour[];
  partColours: ChartColour[];
  patternId: (i: number) => string | undefined;
  dashAt: (i: number) => string | undefined;
  donutTotal: number;
  legendItems: ChartLegendItem[];
  showLegend: boolean;
  total?: React.ReactNode;
  totalLabel?: React.ReactNode;
  details?: (datum: ChartDatum, index: number) => React.ReactNode;
  yMin?: number;
  yMax?: number;
};

function Plot(p: PlotProps) {
  const { variant, size, data, series, orientation, stacked, fmt, uid } = p;
  const [boxRef, box] = useSize<HTMLDivElement>();
  // The hovered or focused mark. Leaving one waits GLIDE_CLOSE_DELAY before it clears, so reaching the
  // next mark in that time keeps the one tooltip and it glides there (useGlideTarget).
  const [hovered, setActive] = useGlideTarget<Mark>();
  const [focusMark, setFocusMark] = React.useState<Mark>({ c: 0, s: 0 });
  const [focused, setFocused] = React.useState(false);
  const [focusVisible, setFocusVisible] = React.useState(false);
  // The pinned point: its detail pop-over is open, anchored on it.
  const [pinned, setPinned] = React.useState<Mark | null>(null);
  // While a point is pinned it stays the active one (its pop-over is anchored on it).
  const active = pinned ?? hovered;
  const markRefs = React.useRef(new Map<string, SVGElement>());
  const donut = variant === "donut";

  // Orientation of bars: horizontal when the names would collide under the columns.
  const longest = Math.max(...data.map((d) => d.label.length));
  const yAxisW = 40;
  const band = box.width > 0 ? (box.width - yAxisW) / Math.max(1, data.length) : 0;
  const horizontal = variant === "bar" && (orientation === "horizontal" || (orientation === "auto" && box.width > 0 && longest > 4 && textWidth(data.reduce((a, d) => (d.label.length > a.length ? d.label : a), "")) + 8 > band));

  // Marks in keyboard order: category by category; within one, series by series.
  const markCount = { c: data.length, s: donut ? 1 : series.length };
  const key = (m: Mark) => `${m.c}-${m.s}`;
  const move = (e: React.KeyboardEvent) => {
    const { c, s } = focusMark;
    let next: Mark | null = null;
    const nextKey = horizontal ? { prevC: "ArrowUp", nextC: "ArrowDown", prevS: "ArrowLeft", nextS: "ArrowRight" } : { prevC: "ArrowLeft", nextC: "ArrowRight", prevS: "ArrowDown", nextS: "ArrowUp" };
    if (donut) {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = { c: (c + 1) % markCount.c, s: 0 };
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = { c: (c - 1 + markCount.c) % markCount.c, s: 0 };
    } else {
      if (e.key === nextKey.nextC) next = { c: Math.min(markCount.c - 1, c + 1), s };
      if (e.key === nextKey.prevC) next = { c: Math.max(0, c - 1), s };
      if (e.key === nextKey.nextS) next = { c, s: Math.min(markCount.s - 1, s + 1) };
      if (e.key === nextKey.prevS) next = { c, s: Math.max(0, s - 1) };
    }
    if ((e.key === "Enter" || e.key === " ") && p.details) {
      e.preventDefault();
      setPinned(focusMark);
      setActive(focusMark);
      return;
    }
    if (e.key === "Home") next = { c: 0, s: 0 };
    if (e.key === "End") next = { c: markCount.c - 1, s: donut ? 0 : markCount.s - 1 };
    if (!next) return;
    e.preventDefault();
    setFocusMark(next);
    setActive(next);
    markRefs.current.get(key(next))?.focus();
  };
  const markProps = (m: Mark, label: string) => ({
    ref: (el: SVGElement | null) => {
      if (el) markRefs.current.set(key(m), el);
      else markRefs.current.delete(key(m));
    },
    tabIndex: focusMark.c === m.c && focusMark.s === m.s ? 0 : -1,
    role: "img",
    "aria-label": label,
    "data-part": "mark",
    "data-mark": key(m),
    onFocus: (e: React.FocusEvent<SVGElement>) => {
      setFocusMark(m);
      setActive(m);
      setFocused(true);
      setFocusVisible(e.currentTarget.matches(":focus-visible"));
    },
    onBlur: (e: React.FocusEvent<SVGElement>) => {
      setFocused(false);
      // Focus moving to another mark (the arrow keys) glides; focus leaving the plot closes at once.
      const next = e.relatedTarget as Element | null;
      const inPlot = Boolean(next && next.closest('[data-part="plot-svg"]') === e.currentTarget.closest('[data-part="plot-svg"]'));
      if (!pinned) setActive(null, !inPlot);
    },
    onKeyDown: move,
    ...(p.details
      ? {
          "aria-haspopup": "dialog" as const,
          "aria-expanded": pinned != null && pinned.c === m.c && pinned.s === m.s,
          onClick: () => {
            setFocusMark(m);
            setActive(m);
            setPinned(m);
          },
          style: { cursor: "pointer" },
        }
      : {}),
    className: "outline-none",
  });
  const valueOf = (d: ChartDatum, s: ChartSeries) => d.values[s.key];
  const nameOf = (c: number, s: number) => {
    const d = data[c];
    const ser = series[s];
    const v = valueOf(d, ser);
    const change = d.change ? `, ${d.change.label}` : "";
    if (donut) return `${d.label}: ${fmt.value(v ?? 0)}, ${fmt.share(p.donutTotal ? ((v ?? 0) / p.donutTotal) * 100 : 0)}${change}`;
    return `${d.label}, ${series.length > 1 ? `${ser.label}: ` : ""}${v == null ? "–" : fmt.value(v)}${change}`;
  };

  // Tooltip content for the active mark.
  const tip = (() => {
    if (!active) return null;
    const d = data[active.c];
    if (!d) return null;
    if (donut) {
      const v = valueOf(d, series[0]) ?? 0;
      return { title: d.label, change: d.change, rows: [{ label: series[0].label, value: fmt.value(v), colour: p.partColours[active.c], pattern: p.patternId(active.c) }, { label: p.words.share, value: fmt.share(p.donutTotal ? (v / p.donutTotal) * 100 : 0) }] };
    }
    const rows: ChartTooltipRow[] = series.map((s, i) => ({ label: s.label, value: valueOf(d, s) == null ? "–" : fmt.value(valueOf(d, s) as number), colour: p.seriesColours[i], pattern: p.patternId(i), dash: p.dashAt(i), line: variant === "line", active: series.length > 1 && focused && i === active.s }));
    const sum = series.reduce((a, s) => a + (valueOf(d, s) ?? 0), 0);
    return { title: d.label, change: d.change, rows, total: stacked && series.length > 1 ? { label: p.words.total, value: fmt.value(sum) } : undefined };
  })();

  let svg: React.ReactNode = null;
  /* Where the tooltip goes: beside the category (columns, lines), above or below the row (horizontal
     bars) or over the centre of the ring (donut), so it never covers the mark it describes. */
  let anchor: { x: number; y: number; place: "beside" | "above" | "below" | "centre"; gap?: number } | null = null;
  // What a pinned column's pop-over sits beside: its bar's box (other marks use the tooltip's anchor, a point).
  let pinAt: { x: number; y: number; w: number; h: number } | null = null;
  let height = 0;
  // The focus outline is drawn last, over every mark, so a neighbour never covers it.
  let focusNode: React.ReactNode = null;
  const outlineOn = (node: React.ReactNode) => {
    focusNode = node;
    return null;
  };
  const W = box.width;
  const dimOthers = (c: number) => (active && active.c !== c ? 0.4 : 1);
  const focusOutline = (x: number, y: number, w: number, h: number) => <rect data-part="focus" x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={RADIUS + 2} fill="none" strokeWidth={2} className={parts.focus} />;

  if (W > 0 && box.height > 0 && !donut && !horizontal) {
    /* -------- vertical bars and lines -------- */
    height = box.height;
    const values = data.flatMap((d) => (stacked ? [series.reduce((a, s) => a + (valueOf(d, s) ?? 0), 0)] : series.map((s) => valueOf(d, s) ?? 0)));
    /* The value axis runs from 0 to the highest value. A line may start it at yMin (never above the
       lowest value) and raise its top to yMax. Bars always start at 0: a bar's length is its value
       (yMin and yMax are a type error on them, and ignored if they come through anyway). */
    const lineAxis = variant === "line";
    const given = data.flatMap((d) => series.map((s) => valueOf(d, s)).filter((v): v is number => v != null));
    const floor = lineAxis && p.yMin != null ? Math.min(p.yMin, ...given) : 0;
    const max = Math.max(floor, (lineAxis && p.yMax) || 0, ...values);
    const ticks = niceTicks(max, size === "sm" ? 2 : size === "md" ? 4 : 5, floor);
    const bottom = ticks[0];
    const top = ticks[ticks.length - 1];
    const tickW = Math.ceil(Math.max(...ticks.map((t) => textWidth(fmt.tick(t, top)))) * 1.15) + 12;
    const endLabels = variant === "line" && series.length > 1 && series.length <= 4 && W >= 480;
    const endW = endLabels ? Math.max(...series.map((s) => textWidth(s.label))) + 12 : 0;
    const m = { top: 8, right: endW + (variant === "line" ? 8 : 0), bottom: 28, left: tickW };
    const iw = Math.max(1, W - m.left - m.right);
    const ih = Math.max(1, height - m.top - m.bottom);
    const y = (v: number) => m.top + ih - ((Math.max(bottom, v) - bottom) / (top - bottom)) * ih;
    const n = data.length;
    const bandW = iw / n;
    const cx = (i: number) => (variant === "line" ? m.left + (n === 1 ? iw / 2 : (i * iw) / (n - 1)) : m.left + bandW * (i + 0.5));
    const labelW = Math.max(...data.map((d) => textWidth(d.label))) + 8;
    const stepX = Math.max(1, Math.ceil(labelW / (variant === "line" ? iw / Math.max(1, n - 1) : bandW)));
    const axis = (
      <g aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={W - m.right + (variant === "line" ? 0 : 0)} y1={y(t)} y2={y(t)} strokeWidth={1} className={t === bottom ? parts.baseline : parts.grid} shapeRendering="crispEdges" />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className={cn("fill-current text-label-sm", parts.tick)}>
              {fmt.tick(t, top)}
            </text>
          </g>
        ))}
        {data.map((d, i) =>
          i % stepX === 0 || (variant === "line" && i === n - 1 && (n - 1) % stepX >= stepX / 2) ? (
            <text key={d.label} data-part="tick-x" x={cx(i)} y={height - 8} textAnchor={variant === "line" && i === 0 ? "start" : variant === "line" && i === n - 1 ? "end" : "middle"} className={cn("fill-current text-label-sm", parts.tick)}>
              {d.label}
            </text>
          ) : null,
        )}
      </g>
    );

    if (variant === "bar") {
      const k = stacked ? 1 : series.length;
      const thick = Math.max(2, Math.min(BAR_MAX, (bandW * 0.7 - GAP * (k - 1)) / k));
      const groupW = thick * k + GAP * (k - 1);
      svg = (
        <>
          {axis}
          {data.map((d, c) => {
            const x0 = cx(c) - groupW / 2;
            let acc = 0;
            const marks = series.map((s, si) => {
              const v = valueOf(d, s) ?? 0;
              const isTop = stacked ? series.slice(si + 1).every((t) => !(valueOf(d, t) ?? 0)) : true;
              const yTop = stacked ? y(acc + v) : y(v);
              const yBase = stacked ? y(acc) : y(bottom);
              acc += v;
              const x = stacked ? x0 : x0 + si * (thick + GAP);
              const h = Math.max(0, yBase - yTop - (stacked && si > 0 ? GAP : 0));
              const yy = stacked && si > 0 ? yTop : yTop;
              const path = barPath(x, yy, thick, h, "up", isTop);
              if (active && active.c === c && active.s === si) {
                anchor = { x: cx(c), y: m.top, place: "beside", gap: groupW / 2 + 8 };
                pinAt = { x, y: yy, w: thick, h: Math.max(1, h) };
              }
              return (
                <g key={s.key} opacity={dimOthers(c)} className="transition-opacity duration-fast ease-standard motion-reduce:transition-none">
                  <path d={path || `M${x},${yBase}h${thick}`} className={FILL[p.seriesColours[si]]} />
                  {p.patternId(si) && path ? <path d={path} fill={`url(#${p.patternId(si)})`} /> : null}
                  <rect x={x} y={m.top} width={thick} height={ih} fill="transparent" {...markProps({ c, s: si }, nameOf(c, si))} />
                  {focused && focusVisible && active && active.c === c && active.s === si ? outlineOn(focusOutline(x, Math.min(yy, yBase - 1), thick, Math.max(1, h))) : null}
                </g>
              );
            });
            return (
              <g key={d.label} data-part="category" onPointerEnter={() => setActive({ c, s: 0 })} onPointerLeave={() => !focused && setActive(null)}>
                <rect x={m.left + bandW * c} y={m.top} width={bandW} height={ih} fill="transparent" />
                {marks}
              </g>
            );
          })}
        </>
      );
    } else {
      /* line */
      const pointer = (e: React.PointerEvent<SVGRectElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const c = Math.max(0, Math.min(n - 1, Math.round(n === 1 ? 0 : (x / r.width) * (n - 1))));
        setActive({ c, s: active?.s ?? 0 });
      };
      const ends = series.map((s, si) => {
        let last = n - 1;
        while (last >= 0 && valueOf(data[last], s) == null) last--;
        return { si, last, y: last >= 0 ? y(valueOf(data[last], s) as number) : 0 };
      });
      const endsClear = endLabels && [...ends].sort((a, b) => a.y - b.y).every((e, i, arr) => i === 0 || e.y - arr[i - 1].y >= 16);
      if (active) anchor = { x: cx(active.c), y: m.top, place: "beside", gap: 12 };
      svg = (
        <>
          {axis}
          {active ? <line data-part="crosshair" x1={cx(active.c)} x2={cx(active.c)} y1={m.top} y2={m.top + ih} strokeWidth={1} className={parts.crosshair} shapeRendering="crispEdges" aria-hidden="true" /> : null}
          {series.map((s, si) => {
            let d = "";
            let a = "";
            let open = false;
            let startX = 0;
            data.forEach((row, i) => {
              const v = valueOf(row, s);
              if (v == null) {
                if (open && p.area) a += `L${cx(i - 1)},${y(bottom)}L${startX},${y(bottom)}Z`;
                open = false;
                return;
              }
              d += `${open ? "L" : "M"}${cx(i)},${y(v)}`;
              if (p.area) a += `${open ? "L" : "M"}${cx(i)},${y(v)}`;
              if (!open) startX = cx(i);
              open = true;
            });
            if (open && p.area) a += `L${cx(n - 1)},${y(bottom)}L${startX},${y(bottom)}Z`;
            const colour = p.seriesColours[si];
            const end = ends[si];
            return (
              <g key={s.key} data-part="series" aria-hidden="true">
                {p.area ? <path d={a} className={FILL[colour]} fillOpacity={0.1} /> : null}
                <path d={d} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={p.dashAt(si)} className={STROKE[colour]} />
                {end.last >= 0 ? <circle cx={cx(end.last)} cy={end.y} r={4} strokeWidth={2} className={cn(FILL[colour], parts.gap)} /> : null}
                {endsClear && end.last >= 0 ? (
                  <text data-part="end-label" x={cx(end.last) + 10} y={end.y} dy="0.32em" className={cn("fill-current text-label-sm", parts.value)}>
                    {s.label}
                  </text>
                ) : null}
              </g>
            );
          })}
          {active
            ? series.map((s, si) => {
                const v = valueOf(data[active.c], s);
                return v == null ? null : <circle key={s.key} data-part="active-dot" cx={cx(active.c)} cy={y(v)} r={4} strokeWidth={2} className={cn(FILL[p.seriesColours[si]], parts.gap)} aria-hidden="true" />;
              })
            : null}
          <rect x={m.left} y={m.top} width={iw} height={ih} fill="transparent" onPointerMove={pointer} onPointerDown={pointer} onPointerLeave={() => !focused && setActive(null)} />
          {data.map((row, c) =>
            series.map((s, si) => {
              const v = valueOf(row, s);
              if (v == null) return null;
              const on = focused && focusVisible && active && active.c === c && active.s === si;
              return (
                <g key={`${c}-${s.key}`}>
                  <circle cx={cx(c)} cy={y(v)} r={8} fill="transparent" {...markProps({ c, s: si }, nameOf(c, si))} />
                  {on ? outlineOn(<circle data-part="focus" cx={cx(c)} cy={y(v)} r={8} fill="none" strokeWidth={2} className={parts.focus} />) : null}
                </g>
              );
            }),
          )}
        </>
      );
    }
  } else if (W > 0 && horizontal) {
    /* -------- horizontal bars: the name above each bar, the value at its tip -------- */
    const k = stacked ? 1 : series.length;
    const thick = 16;
    const rowH = 20 + 4 + thick * k + GAP * (k - 1);
    const rowGap = 16;
    height = data.length * rowH + (data.length - 1) * rowGap + 4;
    const totals = data.map((d) => (stacked ? series.reduce((a, s) => a + (valueOf(d, s) ?? 0), 0) : Math.max(0, ...series.map((s) => valueOf(d, s) ?? 0))));
    const max = Math.max(0, ...totals) || 1;
    const valueW = Math.max(...data.flatMap((d) => (stacked ? [fmt.value(series.reduce((a, s) => a + (valueOf(d, s) ?? 0), 0))] : series.map((s) => fmt.value(valueOf(d, s) ?? 0)))).map(textWidth)) + 8;
    const iw = Math.max(1, W - valueW);
    const x = (v: number) => (v / max) * iw;
    const maxChars = Math.floor(W / CHAR);
    svg = (
      <>
        {data.map((d, c) => {
          const y0 = c * (rowH + rowGap);
          const label = d.label.length > maxChars ? `${d.label.slice(0, maxChars - 1)}…` : d.label;
          let acc = 0;
          return (
            <g key={d.label} data-part="category" onPointerEnter={() => setActive({ c, s: 0 })} onPointerLeave={() => !focused && setActive(null)}>
              <rect x={0} y={y0} width={W} height={rowH} fill="transparent" />
              <text aria-hidden="true" data-part="tick-y" x={0} y={y0 + 14} className={cn("fill-current text-caption-regular", parts.summary)}>
                {label}
              </text>
              {series.map((s, si) => {
                const v = valueOf(d, s) ?? 0;
                const isTop = stacked ? series.slice(si + 1).every((t) => !(valueOf(d, t) ?? 0)) : true;
                const by = y0 + 24 + (stacked ? 0 : si * (thick + GAP));
                const bx = stacked ? x(acc) + (si > 0 ? GAP : 0) : 0;
                const bw = Math.max(0, x(v) - (stacked && si > 0 ? GAP : 0));
                acc += v;
                const path = barPath(bx, by, bw, thick, "right", isTop);
                if (active && active.c === c && active.s === si) anchor = y0 >= 96 ? { x: W, y: y0, place: "above" } : { x: W, y: y0 + rowH, place: "below" };
                const showValue = !stacked || si === series.length - 1;
                return (
                  <g key={s.key} opacity={dimOthers(c)} className="transition-opacity duration-fast ease-standard motion-reduce:transition-none">
                    <path d={path || `M0,${by}v${thick}`} className={FILL[p.seriesColours[si]]} />
                    {p.patternId(si) && path ? <path d={path} fill={`url(#${p.patternId(si)})`} /> : null}
                    {showValue ? (
                      <text aria-hidden="true" data-part="value" x={(stacked ? x(totals[c]) : bx + bw) + 8} y={by + thick / 2} dy="0.32em" className={cn("fill-current text-label-sm tabular-nums", parts.value)}>
                        {fmt.value(stacked ? totals[c] : v)}
                      </text>
                    ) : null}
                    <rect x={0} y={by} width={W} height={thick} fill="transparent" {...markProps({ c, s: si }, nameOf(c, si))} />
                    {focused && focusVisible && active && active.c === c && active.s === si ? outlineOn(focusOutline(bx, by, Math.max(1, bw), thick)) : null}
                  </g>
                );
              })}
            </g>
          );
        })}
      </>
    );
  } else if (W > 0 && donut) {
    /* -------- donut -------- */
    const d = box.height;
    height = d;
    const r1 = d / 2;
    const r0 = r1 - Math.round(r1 * 0.3);
    const c0 = { x: r1, y: r1 };
    let a = -Math.PI / 2;
    const segs = data.map((row, i) => {
      const v = valueOf(row, series[0]) ?? 0;
      const span = p.donutTotal ? (v / p.donutTotal) * Math.PI * 2 : 0;
      const seg = { i, a0: a, a1: a + span };
      a += span;
      return seg;
    });
    if (active) {
      const s = segs[active.c];
      const mid = (s.a0 + s.a1) / 2;
      anchor = { x: c0.x, y: c0.y, place: "centre" };
    }
    svg = (
      <>
        {segs.map((s) => {
          const path = arcPath(c0.x, c0.y, r0, r1, s.a0, s.a1);
          const on = active?.c === s.i;
          return (
            <g key={data[s.i].label} opacity={active && !on ? 0.4 : 1} className="transition-opacity duration-fast ease-standard motion-reduce:transition-none" onPointerEnter={() => setActive({ c: s.i, s: 0 })} onPointerLeave={() => !focused && setActive(null)}>
              <path d={path} className={FILL[p.partColours[s.i]]} />
              {p.patternId(s.i) && path ? <path d={path} fill={`url(#${p.patternId(s.i)})`} /> : null}
              <path d={path || `M${c0.x},${c0.y}`} fill="transparent" {...markProps({ c: s.i, s: 0 }, nameOf(s.i, 0))} />
              {on && focused && focusVisible ? outlineOn(<path data-part="focus" d={path} fill="none" strokeWidth={2} className={parts.focus} />) : null}
            </g>
          );
        })}
      </>
    );
  }

  const tipStyle: React.CSSProperties | undefined = anchor
    ? (() => {
        const a = anchor as { x: number; y: number; place: "beside" | "above" | "below" | "centre"; gap?: number };
        if (a.place === "beside") {
          const right = a.x < W * 0.6;
          return { left: right ? a.x + (a.gap ?? 8) : a.x - (a.gap ?? 8), top: a.y, transform: right ? undefined : "translateX(-100%)" };
        }
        if (a.place === "centre") return { left: a.x, top: a.y, transform: "translate(-50%, -50%)" };
        const align = "-100%";
        return { left: a.x, top: a.y, transform: `translate(${align}, ${a.place === "above" ? "calc(-100% - 8px)" : "8px"})` };
      })()
    : undefined;

  const plotSvg =
    W > 0 && height > 0 ? (
      <svg
        role="group"
        aria-labelledby={p.titleId}
        aria-describedby={`${p.summaryId} ${p.keysId}`}
        width={donut ? height : W}
        height={height}
        viewBox={`0 0 ${donut ? height : W} ${height}`}
        className="block overflow-visible"
        data-part="plot-svg"
        data-orientation={variant === "bar" ? (horizontal ? "horizontal" : "vertical") : undefined}
      >
        {svg}
        {focusNode}
      </svg>
    ) : null;

  const tooltip = tip && tipStyle && !pinned ? <ChartTooltip glideKey={active ? `${active.c}-${active.s}` : undefined} title={tip.title} change={tip.change} rows={tip.rows} total={"total" in tip ? tip.total : undefined} className="absolute z-popover" style={tipStyle} /> : null;
  /* The pinned point's detail pop-over, anchored on the point (a column's whole bar). It opens beside
     the point, on the end side, then the start side, and only above (or, flipped, below) when neither
     side has room for it, so it never covers its own point, the chart's title or the other bars more
     than it must. Closing returns focus to the point. */
  const pinBox = pinAt ?? (anchor ? { x: (anchor as { x: number }).x, y: (anchor as { y: number }).y, w: 0, h: 0 } : null);
  const pinSide = ((): "right" | "left" | "top" => {
    const el = boxRef.current;
    if (!pinned || !pinBox || !el || typeof window === "undefined") return "top";
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    // The detail pop-over's width: drawer-sm-width (400), never wider than the window less 32.
    const max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rssb-drawer-sm-width")) || 400;
    const gutter = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rssb-space-8")) || 8;
    const want = Math.min(max, vw - 4 * gutter);
    const start = r.left + pinBox.x;
    const end = start + pinBox.w;
    const roomRight = vw - end - 2 * gutter;
    const roomLeft = start - 2 * gutter;
    const rtl = getComputedStyle(el).direction === "rtl";
    const order: Array<["right" | "left", number]> = rtl ? [["left", roomLeft], ["right", roomRight]] : [["right", roomRight], ["left", roomLeft]];
    const fit = order.find(([, room]) => room >= want);
    return fit ? fit[0] : "top";
  })();
  const pin =
    p.details && pinned && anchor && pinBox ? (
      <Popover
        open
        onOpenChange={(open) => {
          if (open) return;
          const m = pinned;
          setPinned(null);
          setActive(null, true);
          requestAnimationFrame(() => markRefs.current.get(key(m))?.focus());
        }}
      >
        <PopoverAnchor>
          <span aria-hidden="true" data-part="pin-anchor" data-side={pinSide} className="pointer-events-none absolute" style={{ left: pinBox.x, top: pinBox.y, width: pinBox.w, height: pinBox.h }} />
        </PopoverAnchor>
        <PopoverContent wash side={pinSide} align="center">
          {p.details(data[pinned.c], pinned.c)}
        </PopoverContent>
      </Popover>
    ) : null;

  if (donut) {
    const centreBig = size !== "sm";
    return (
      <div data-part="plot" className="flex min-w-0 flex-col items-center gap-24 sm:flex-row sm:items-center">
        <div ref={boxRef} className={cn("relative shrink-0", sizes[size])}>
          {plotSvg}
          <div data-part="centre" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-24 text-center">
            <span className={cn("tabular-nums", centreBig ? "text-hero-bold" : "text-content-bold", parts.centreValue)}>{p.total ?? fmt.value(p.donutTotal)}</span>
            <span className={cn("text-caption-regular", parts.centreLabel)}>{p.totalLabel ?? p.words.total}</span>
          </div>
          {tooltip}
          {pin}
        </div>
        {p.showLegend ? <ChartLegend items={p.legendItems} stacked className="w-full min-w-0 sm:w-auto sm:max-w-measure-narrow sm:flex-1" /> : null}
      </div>
    );
  }

  return (
    <div ref={boxRef} data-part="plot" className={cn("relative w-full min-w-0", horizontal ? undefined : heights[size])} data-uid={uid}>
      {plotSvg}
      {tooltip}
      {pin}
    </div>
  );
}

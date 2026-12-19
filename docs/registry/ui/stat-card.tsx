"use client";

/**
 * RSSB Stat card: one figure that matters on a dashboard, with its name and, optionally, how it
 * changed (Applications to review 128, up 12 from yesterday).
 *
 *   card (default)  a figure tile: a quiet fill (bg-subtle), no edge, no shadow, radius-xl, padding
 *                   24 from 640 (16 below). The label row: an optional 20 bulk icon in
 *                   icon-default, 8 before the label (caption-medium text-secondary); the figure 8
 *                   under it in heading-4 (32/38) from 640 and hero-bold (28/36) below, tabular
 *                   figures; an optional comparison line under the figure in caption-regular: an
 *                   arrow, the amount and the words that say what it is compared with ("vs last
 *                   month"). An optional action (a "View all" link, a menu) sits at the end of the
 *                   label row. With chart, a Chart sits 16 under the figure and fills the tile.
 *   tile            a compact count inside a card (a Card, subtle, padding md, radius-lg): the
 *                   label over the value in content-bold. No icon, no change, no action.
 *   banner          the page's one hero block ("Cases waiting for you 14"): a full-width fill of
 *                   bg-primary-subtle, no edge, radius-xl, padding 16 (24 from 640): the same label
 *                   row (icon and label in text-primary on the tint), the figure in heading-3 (40/48)
 *                   from 640 (heading-4 below), an optional description under it, and the action
 *                   (the page's one filled Button: "Open my queue") at the end, dropping under the
 *                   text on a phone. One per page.
 *
 * The change is never colour alone: the arrow (arrow-up, arrow-down or minus) and the visually
 * hidden word before the amount ("Up", "Down", "No change") say the direction; the colour says
 * whether that is good. tone follows the trend by default (up success, down error) and is set
 * by hand when down is good (fewer overdue declarations).
 *
 * The label and value are a <dl> (<dt> and <dd>), so the figure is read with its name.
 *
 * Calm and confident: the number leads (a figure larger than anything around it, tabular figures so
 * a row of figures lines up), the tile is a fill and not an outline (a page of figure tiles is not a
 * grid of boxes), and every figure has the same quiet icon on its label line instead of a round
 * two-tone disc. Measured against Untitled UI's metric cards (reference/untitledui/components-metrics:
 * a 14 medium label in a secondary grey 8 over the value) and Wise / Uniswap's stat tiles (pale fill,
 * no edge, a figure at about twice body).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper, and the RSSB Card and Icon (card.tsx, icon.tsx + icon-data.ts) beside this file. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";
import { Icon, type IconName } from "./icon";

/** card (default): the dashboard card, with an optional icon, change and action. tile: a compact label and value for a row of counts or a breakdown inside a card. banner: the count at the top of a work page, with a description and an action. */
export type StatCardVariant = "card" | "tile" | "banner";
/** The direction of the change: up (arrow-up), down (arrow-down) or flat (minus). */
export type StatCardTrend = "up" | "down" | "flat";
/** Whether the change is good (success, text-success), bad (error, text-error) or neither (neutral, text-secondary). */
export type StatCardTone = "success" | "error" | "neutral";
/** @deprecated The tone values before success and error: use success for positive, error for negative. Removed in the next minor version. */
export type StatCardLegacyTone = "positive" | "negative";
const legacyTones: Record<StatCardLegacyTone, StatCardTone> = { positive: "success", negative: "error" };

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs: the fill each variant
 * draws and the value on it. card: the bg-subtle figure tile, no edge (bg-subtle is neutral-800 in
 * dark, one step above the bg-page it rests on). tile: a subtle Card (bg-subtle, bg-page in dark)
 * inside a card. banner: bg-primary-subtle with no edge, every word text-primary (text-secondary is
 * not read on the tint).
 */
const colours: Record<StatCardVariant, { bg: string; bgDark?: string; fg: string; border?: string }> = {
  card: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
  tile: {
    bg: "bg-subtle",
    bgDark: "bg-page",
    fg: "text-primary",
  },
  banner: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
};

/**
 * Tokens of the parts, for the docs and stat-card.test.mjs. text-secondary and icon-default name
 * bg-subtle in their usage notes, so npm run check:contrast covers the label and the icon on the
 * tile; on the banner the icon takes the label's text-primary (read on bg-primary-subtle).
 */
const parts = {
  label: "text-secondary",
  value: "text-primary",
  success: "text-success",
  error: "text-error",
  neutral: "text-secondary",
  context: "text-secondary",
  icon: "text-icon-default",
  bannerLabel: "text-primary",
};

const toneClasses: Record<StatCardTone, string> = {
  success: parts.success,
  error: parts.error,
  neutral: parts.neutral,
};
const trendIcons: Record<StatCardTrend, IconName> = { up: "arrow-up", down: "arrow-down", flat: "minus" };
const trendTones: Record<StatCardTrend, StatCardTone> = { up: "success", down: "error", flat: "neutral" };

/* The figure's type per variant: it leads its tile. card: heading-4 (32/38) from 640, hero-bold
   (28/36) below; banner, the page's hero figure: heading-3 (40/48) from 640, heading-4 below; tile:
   content-bold. Tabular figures everywhere, so figures and amounts line up. */
const valueType: Record<StatCardVariant, string> = {
  card: "text-hero-bold sm:text-heading-4",
  tile: "text-content-bold",
  banner: "text-heading-4 sm:text-heading-3",
};

/** Every word the card announces, from the translation files. */
export type StatCardText = {
  /** Read before the change when the trend is up: "Up" ("Up 12% vs last month"). */
  up: string;
  /** Read before the change when the trend is down: "Down". */
  down: string;
  /** Read before the change when the trend is flat: "No change". */
  flat: string;
};

export const defaultStatCardText: StatCardText = {
  up: "Up",
  down: "Down",
  flat: "No change",
};

export type StatCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** card (default) for a dashboard figure; tile for a compact count inside a card; banner for the page's one hero figure with its next step. */
  variant?: StatCardVariant;
  /** What the figure counts, in sentence case: "Applications to review", "Contributions received". */
  label: React.ReactNode;
  /** An InfoTip after the label: a second, optional layer (how the figure is worked out, what a term means). Never the only place a required instruction lives. */
  info?: React.ReactNode;
  /** The figure, formatted: "128", "RWF 45.2M", "96%". */
  value: React.ReactNode;
  /** card and banner: an icon that names the subject (document-text for applications, wallet-money for payments), drawn as a 20 bulk icon 8 before the label, in icon-default (text-primary on the banner). Decorative. */
  icon?: IconName;
  /** card only: the amount of change, formatted: "12%", "3", "RWF 1.2M". Needs trend. Shown on the comparison line under the figure. */
  change?: React.ReactNode;
  /** card only: the direction of the change: up, down or flat (default). Draws the arrow and the hidden word before the amount. */
  trend?: StatCardTrend;
  /** card only: whether the change is good. Default: success for up, error for down, neutral for flat. Set it when down is good (fewer overdue declarations) or up is bad. */
  tone?: StatCardTone | StatCardLegacyTone;
  /** card only: what the change is compared with, after it: "vs last month", "from yesterday". */
  changeContext?: React.ReactNode;
  /** card: one action at the end of the label row: a "View all" Link, or a ghost sm icon Button that opens a Dropdown menu. banner: the page's next step at the end, the page's one filled Button ("Open my queue"). */
  action?: React.ReactNode;
  /** banner only: one line under the figure: "12 have waited more than 30 days". */
  description?: React.ReactNode;
  /** card only: a Chart under the figure, 16 below it, filling the tile (the figure is its header; give the Chart hideTitle). */
  chart?: React.ReactNode;
  /** The hidden words read before the change, from the translation files: up ("Up"), down ("Down"), flat ("No change"). */
  text?: Partial<StatCardText>;
};

/** A dashboard figure with its label and, optionally, an icon on its label line, how it changed and an action. */
export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(function StatCard(
  { variant = "card", label, info, value, icon, change, trend = "flat", tone: toneProp, changeContext, action, description, chart, text, className, ...props },
  ref,
) {
  const words = { ...defaultStatCardText, ...text };
  const tone = toneProp && toneProp in legacyTones ? legacyTones[toneProp as StatCardLegacyTone] : (toneProp as StatCardTone | undefined);
  const tile = variant === "tile";
  const banner = variant === "banner";
  if (process.env.NODE_ENV !== "production" && tile && (icon || change !== undefined || action)) {
    console.warn("StatCard: a tile shows a label and a value only; icon, change and action are for the card variant.");
  }
  if (process.env.NODE_ENV !== "production" && banner && change !== undefined) {
    console.warn("StatCard: a banner has no change; give the context in description.");
  }
  if (process.env.NODE_ENV !== "production" && variant !== "card" && chart) {
    console.warn("StatCard: chart is for the card variant.");
  }
  if (process.env.NODE_ENV !== "production" && !banner && description) {
    console.warn("StatCard: description is for the banner variant.");
  }

  const labelIcon =
    icon && !tile ? (
      <span data-part="icon" aria-hidden="true" className={cn("flex shrink-0", banner ? undefined : parts.icon)}>
        <Icon name={icon} size={20} variant="bulk" />
      </span>
    ) : null;
  const hasChange = variant === "card" && change !== undefined && change !== null;

  const figure = (
    <dl data-part="figure" className={cn("m-0 flex min-w-0 flex-col", tile ? "gap-4" : "gap-8")}>
      <dt data-part="label" className={cn("m-0 flex min-w-0 items-center gap-8 break-words text-caption-medium", banner ? parts.bannerLabel : parts.label)}>
        {labelIcon}
        <span className="min-w-0">{label}</span>
        {info}
      </dt>
      <dd data-part="value-row" className="m-0 flex min-w-0 flex-col gap-4">
        <span data-part="value" className={cn("min-w-0 break-words tabular-nums", valueType[variant], parts.value)}>
          {value}
        </span>
        {hasChange ? (
          <span data-part="change" data-trend={trend} data-tone={tone ?? trendTones[trend]} className="flex min-w-0 flex-wrap items-center gap-x-8 text-caption-regular">
            <span className={cn("flex items-center gap-4", toneClasses[tone ?? trendTones[trend]])}>
              <Icon name={trendIcons[trend]} size={16} />
              <span className="sr-only">{words[trend]} </span>
              <span className="tabular-nums">{change}</span>
            </span>
            {changeContext ? <span className={parts.context}>{changeContext}</span> : null}
          </span>
        ) : null}
      </dd>
    </dl>
  );

  if (banner) {
    return (
      <div
        ref={ref}
        {...props}
        data-rssb="stat-card"
        data-variant="banner"
        className={cn("flex min-w-0 flex-col gap-16 rounded-xl p-16 font-sans sm:flex-row sm:items-center sm:p-24", colours.banner.bg, className)}
      >
        <div data-part="top" className="flex min-w-0 flex-1 flex-col gap-4">
          {figure}
          {description ? (
            <p data-part="description" className={cn("m-0 break-words text-caption-regular", parts.bannerLabel)}>
              {description}
            </p>
          ) : null}
        </div>
        {action ? (
          <div data-part="action" className="flex shrink-0 flex-wrap items-center gap-12">
            {action}
          </div>
        ) : null}
      </div>
    );
  }

  if (tile) {
    return (
      <div ref={ref} {...props} data-rssb="stat-card" data-variant="tile" className={cn("grid min-w-0", className)}>
        <Card variant="subtle" padding="md">
          {figure}
        </Card>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      {...props}
      data-rssb="stat-card"
      data-variant="card"
      className={cn("flex min-w-0 flex-col rounded-xl p-16 font-sans sm:p-24", chart ? "gap-16" : undefined, colours.card.bg, className)}
    >
      <div data-part="top" className="flex min-w-0 items-start justify-between gap-16">
        <div className="min-w-0 flex-1">{figure}</div>
        {action ? (
          <div data-part="action" className="flex shrink-0 items-center">
            {action}
          </div>
        ) : null}
      </div>
      {chart ? (
        <div data-part="chart" className="min-w-0">
          {chart}
        </div>
      ) : null}
    </div>
  );
});
